/**
 * useVideoSession — manages WebRTC peer connection for optional video chat.
 *
 * When enabled=false or sessionId is null, the hook is a no-op.
 * Signalling is done via the backend canister (setOffer/setAnswer/addIceCandidate/getSignallingState).
 *
 * Improvements:
 *  - getUserMedia failures produce friendly messages via permissionError string
 *  - 20s connecting timeout: if WebRTC stays in "connecting" too long, status
 *    transitions to "failed" with a descriptive message
 *  - All WebRTC resources and timers are fully cleaned up on unmount
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useBackend } from "./useBackend";

export type VideoConnectionStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "failed";

export interface VideoSessionReturn {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  isMuted: boolean;
  isCameraOff: boolean;
  toggleMute: () => void;
  toggleCamera: () => void;
  connectionStatus: VideoConnectionStatus;
  permissionDenied: boolean;
  /** Human-readable error message when permissionDenied is true */
  permissionError: string | null;
  cleanup: () => void;
}

const STUN_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
];

const SIGNAL_POLL_MS = 1500;
const CONNECTING_TIMEOUT_MS = 20_000;

interface UseVideoSessionOptions {
  enabled: boolean;
  isInitiator: boolean;
  sessionId: string | null;
}

export function useVideoSession({
  enabled,
  isInitiator,
  sessionId,
}: UseVideoSessionOptions): VideoSessionReturn {
  const backend = useBackend();

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [connectionStatus, setConnectionStatus] =
    useState<VideoConnectionStatus>("idle");
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  const peerRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const signalPollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const connectingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const cleanedUpRef = useRef(false);
  const appliedCandidatesRef = useRef<Set<string>>(new Set());
  const offerSentRef = useRef(false);
  const answerSentRef = useRef(false);

  const stopSignalPoll = useCallback(() => {
    if (signalPollRef.current) {
      clearInterval(signalPollRef.current);
      signalPollRef.current = null;
    }
  }, []);

  const stopConnectingTimeout = useCallback(() => {
    if (connectingTimeoutRef.current) {
      clearTimeout(connectingTimeoutRef.current);
      connectingTimeoutRef.current = null;
    }
  }, []);

  const cleanup = useCallback(() => {
    cleanedUpRef.current = true;
    stopSignalPoll();
    stopConnectingTimeout();

    if (localStreamRef.current) {
      for (const t of localStreamRef.current.getTracks()) t.stop();
      localStreamRef.current = null;
    }

    if (peerRef.current) {
      peerRef.current.onicecandidate = null;
      peerRef.current.ontrack = null;
      peerRef.current.onconnectionstatechange = null;
      peerRef.current.close();
      peerRef.current = null;
    }

    setLocalStream(null);
    setRemoteStream(null);
    setConnectionStatus("idle");
    offerSentRef.current = false;
    answerSentRef.current = false;
    appliedCandidatesRef.current = new Set();
  }, [stopSignalPoll, stopConnectingTimeout]);

  const toggleMute = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const newMuted = !isMuted;
    for (const t of stream.getAudioTracks()) t.enabled = !newMuted;
    setIsMuted(newMuted);
  }, [isMuted]);

  const toggleCamera = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const newOff = !isCameraOff;
    for (const t of stream.getVideoTracks()) t.enabled = !newOff;
    setIsCameraOff(newOff);
  }, [isCameraOff]);

  // Stable refs so the effect body stays stable across re-renders
  const backendRef = useRef(backend);
  backendRef.current = backend;

  const stopSignalPollRef = useRef(stopSignalPoll);
  stopSignalPollRef.current = stopSignalPoll;

  const stopConnectingTimeoutRef = useRef(stopConnectingTimeout);
  stopConnectingTimeoutRef.current = stopConnectingTimeout;

  const cleanupRef = useRef(cleanup);
  cleanupRef.current = cleanup;

  useEffect(() => {
    if (!enabled || !sessionId || !backend.ready) return;

    cleanedUpRef.current = false;
    offerSentRef.current = false;
    answerSentRef.current = false;
    appliedCandidatesRef.current = new Set();

    let acquiredStream: MediaStream | null = null;

    const start = async () => {
      // 1. Get user media with friendly error handling
      try {
        acquiredStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
      } catch (err: unknown) {
        setPermissionDenied(true);

        let message = "Could not access camera or microphone.";
        if (err instanceof DOMException) {
          if (
            err.name === "NotAllowedError" ||
            err.name === "PermissionDeniedError"
          ) {
            message =
              "Camera/microphone access was denied. Please allow permissions in your browser and try again.";
          } else if (
            err.name === "NotFoundError" ||
            err.name === "DevicesNotFoundError"
          ) {
            message =
              "No camera or microphone found. Falling back to text chat.";
          } else if (err.name === "NotReadableError") {
            message =
              "Your camera or microphone is already in use by another app. Please close it and try again.";
          } else if (err.name === "OverconstrainedError") {
            message =
              "Your camera does not meet the requirements. Falling back to text chat.";
          }
        }

        setPermissionError(message);
        toast.error(message, { duration: 6000 });
        return;
      }

      if (cleanedUpRef.current) {
        for (const t of acquiredStream.getTracks()) t.stop();
        return;
      }

      localStreamRef.current = acquiredStream;
      setLocalStream(acquiredStream);
      setConnectionStatus("connecting");

      // 2. Start 20s timeout for "connecting" state
      connectingTimeoutRef.current = setTimeout(() => {
        connectingTimeoutRef.current = null;
        if (cleanedUpRef.current) return;
        // Only fire if still connecting (not yet connected or failed)
        setConnectionStatus((prev) => {
          if (prev === "connecting") {
            stopSignalPollRef.current();
            toast.error(
              "Video connection timed out. Falling back to text chat.",
              { duration: 6000 },
            );
            return "failed";
          }
          return prev;
        });
      }, CONNECTING_TIMEOUT_MS);

      // 3. Create peer connection
      const pc = new RTCPeerConnection({ iceServers: STUN_SERVERS });
      peerRef.current = pc;

      for (const t of acquiredStream.getTracks()) {
        pc.addTrack(t, acquiredStream);
      }

      pc.ontrack = (event) => {
        setRemoteStream(event.streams?.[0] ?? null);
      };

      pc.onconnectionstatechange = () => {
        const s = pc.connectionState;
        if (s === "connected") {
          stopConnectingTimeoutRef.current();
          setConnectionStatus("connected");
        } else if (s === "failed" || s === "closed") {
          stopConnectingTimeoutRef.current();
          stopSignalPollRef.current();
          setConnectionStatus("failed");
          toast.error("Video connection failed. Falling back to text chat.", {
            duration: 6000,
          });
        } else if (s === "connecting" || s === "new") {
          setConnectionStatus("connecting");
        }
      };

      pc.onicecandidate = async (event) => {
        if (!event.candidate) return;
        await backendRef.current
          .addIceCandidate(event.candidate.candidate)
          .catch(() => {});
      };

      // 4. Initiator: create offer and poll for answer
      if (isInitiator) {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        await backendRef.current.setOffer(offer.sdp ?? "").catch(() => {});
        offerSentRef.current = true;

        signalPollRef.current = setInterval(async () => {
          if (cleanedUpRef.current) {
            stopSignalPollRef.current();
            return;
          }
          try {
            const result = await backendRef.current.getSignallingState();
            if (result.__kind__ !== "Ok") return;

            if (
              result.answer &&
              pc.remoteDescription === null &&
              pc.signalingState !== "stable"
            ) {
              await pc.setRemoteDescription(
                new RTCSessionDescription({
                  type: "answer",
                  sdp: result.answer,
                }),
              );
            }

            for (const c of result.iceCandidates ?? []) {
              if (!c || appliedCandidatesRef.current.has(c)) continue;
              appliedCandidatesRef.current.add(c);
              await pc
                .addIceCandidate(new RTCIceCandidate({ candidate: c }))
                .catch(() => {});
            }
          } catch {
            // swallow — signal poll errors are transient
          }
        }, SIGNAL_POLL_MS);
      } else {
        // 5. Responder: poll for offer and send answer
        signalPollRef.current = setInterval(async () => {
          if (cleanedUpRef.current) {
            stopSignalPollRef.current();
            return;
          }
          try {
            const result = await backendRef.current.getSignallingState();
            if (result.__kind__ !== "Ok") return;

            if (
              result.offer &&
              !answerSentRef.current &&
              pc.remoteDescription === null
            ) {
              await pc.setRemoteDescription(
                new RTCSessionDescription({ type: "offer", sdp: result.offer }),
              );
              const answer = await pc.createAnswer();
              await pc.setLocalDescription(answer);
              await backendRef.current
                .setAnswer(answer.sdp ?? "")
                .catch(() => {});
              answerSentRef.current = true;
            }

            for (const c of result.iceCandidates ?? []) {
              if (!c || appliedCandidatesRef.current.has(c)) continue;
              appliedCandidatesRef.current.add(c);
              await pc
                .addIceCandidate(new RTCIceCandidate({ candidate: c }))
                .catch(() => {});
            }
          } catch {
            // swallow — signal poll errors are transient
          }
        }, SIGNAL_POLL_MS);
      }
    };

    start();

    return () => {
      cleanupRef.current();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, sessionId, isInitiator, backend.ready]);

  return {
    localStream,
    remoteStream,
    isMuted,
    isCameraOff,
    toggleMute,
    toggleCamera,
    connectionStatus,
    permissionDenied,
    permissionError,
    cleanup,
  };
}
