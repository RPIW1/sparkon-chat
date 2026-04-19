import { c as createLucideIcon, r as reactExports, j as jsxRuntimeExports, R as React, i as composeRefs$1, k as reactDomExports, d as useBackend, h as ue } from "./index-COVs9ZYg.js";
import { M as MotionConfigContext, i as isHTMLElement, u as useConstant, P as PresenceContext, a as usePresence, b as useIsomorphicLayoutEffect, L as LayoutGroupContext } from "./proxy-CHE_rMtG.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  [
    "path",
    {
      d: "M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z",
      key: "1tc9qg"
    }
  ],
  ["circle", { cx: "12", cy: "13", r: "3", key: "1vg3eu" }]
];
const Camera = createLucideIcon("camera", __iconNode);
function composeEventHandlers(originalEventHandler, ourEventHandler, { checkForDefaultPrevented = true } = {}) {
  return function handleEvent(event) {
    originalEventHandler == null ? void 0 : originalEventHandler(event);
    if (checkForDefaultPrevented === false || !event.defaultPrevented) {
      return ourEventHandler == null ? void 0 : ourEventHandler(event);
    }
  };
}
function createContext2(rootComponentName, defaultContext) {
  const Context = reactExports.createContext(defaultContext);
  const Provider = (props) => {
    const { children, ...context } = props;
    const value = reactExports.useMemo(() => context, Object.values(context));
    return /* @__PURE__ */ jsxRuntimeExports.jsx(Context.Provider, { value, children });
  };
  Provider.displayName = rootComponentName + "Provider";
  function useContext2(consumerName) {
    const context = reactExports.useContext(Context);
    if (context) return context;
    if (defaultContext !== void 0) return defaultContext;
    throw new Error(`\`${consumerName}\` must be used within \`${rootComponentName}\``);
  }
  return [Provider, useContext2];
}
function createContextScope(scopeName, createContextScopeDeps = []) {
  let defaultContexts = [];
  function createContext3(rootComponentName, defaultContext) {
    const BaseContext = reactExports.createContext(defaultContext);
    const index = defaultContexts.length;
    defaultContexts = [...defaultContexts, defaultContext];
    const Provider = (props) => {
      var _a;
      const { scope, children, ...context } = props;
      const Context = ((_a = scope == null ? void 0 : scope[scopeName]) == null ? void 0 : _a[index]) || BaseContext;
      const value = reactExports.useMemo(() => context, Object.values(context));
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Context.Provider, { value, children });
    };
    Provider.displayName = rootComponentName + "Provider";
    function useContext2(consumerName, scope) {
      var _a;
      const Context = ((_a = scope == null ? void 0 : scope[scopeName]) == null ? void 0 : _a[index]) || BaseContext;
      const context = reactExports.useContext(Context);
      if (context) return context;
      if (defaultContext !== void 0) return defaultContext;
      throw new Error(`\`${consumerName}\` must be used within \`${rootComponentName}\``);
    }
    return [Provider, useContext2];
  }
  const createScope = () => {
    const scopeContexts = defaultContexts.map((defaultContext) => {
      return reactExports.createContext(defaultContext);
    });
    return function useScope(scope) {
      const contexts = (scope == null ? void 0 : scope[scopeName]) || scopeContexts;
      return reactExports.useMemo(
        () => ({ [`__scope${scopeName}`]: { ...scope, [scopeName]: contexts } }),
        [scope, contexts]
      );
    };
  };
  createScope.scopeName = scopeName;
  return [createContext3, composeContextScopes(createScope, ...createContextScopeDeps)];
}
function composeContextScopes(...scopes) {
  const baseScope = scopes[0];
  if (scopes.length === 1) return baseScope;
  const createScope = () => {
    const scopeHooks = scopes.map((createScope2) => ({
      useScope: createScope2(),
      scopeName: createScope2.scopeName
    }));
    return function useComposedScopes(overrideScopes) {
      const nextScopes = scopeHooks.reduce((nextScopes2, { useScope, scopeName }) => {
        const scopeProps = useScope(overrideScopes);
        const currentScope = scopeProps[`__scope${scopeName}`];
        return { ...nextScopes2, ...currentScope };
      }, {});
      return reactExports.useMemo(() => ({ [`__scope${baseScope.scopeName}`]: nextScopes }), [nextScopes]);
    };
  };
  createScope.scopeName = baseScope.scopeName;
  return createScope;
}
var useLayoutEffect2 = (globalThis == null ? void 0 : globalThis.document) ? reactExports.useLayoutEffect : () => {
};
var useInsertionEffect = React[" useInsertionEffect ".trim().toString()] || useLayoutEffect2;
function useControllableState({
  prop,
  defaultProp,
  onChange = () => {
  },
  caller
}) {
  const [uncontrolledProp, setUncontrolledProp, onChangeRef] = useUncontrolledState({
    defaultProp,
    onChange
  });
  const isControlled = prop !== void 0;
  const value = isControlled ? prop : uncontrolledProp;
  {
    const isControlledRef = reactExports.useRef(prop !== void 0);
    reactExports.useEffect(() => {
      const wasControlled = isControlledRef.current;
      if (wasControlled !== isControlled) {
        const from = wasControlled ? "controlled" : "uncontrolled";
        const to = isControlled ? "controlled" : "uncontrolled";
        console.warn(
          `${caller} is changing from ${from} to ${to}. Components should not switch from controlled to uncontrolled (or vice versa). Decide between using a controlled or uncontrolled value for the lifetime of the component.`
        );
      }
      isControlledRef.current = isControlled;
    }, [isControlled, caller]);
  }
  const setValue = reactExports.useCallback(
    (nextValue) => {
      var _a;
      if (isControlled) {
        const value2 = isFunction(nextValue) ? nextValue(prop) : nextValue;
        if (value2 !== prop) {
          (_a = onChangeRef.current) == null ? void 0 : _a.call(onChangeRef, value2);
        }
      } else {
        setUncontrolledProp(nextValue);
      }
    },
    [isControlled, prop, setUncontrolledProp, onChangeRef]
  );
  return [value, setValue];
}
function useUncontrolledState({
  defaultProp,
  onChange
}) {
  const [value, setValue] = reactExports.useState(defaultProp);
  const prevValueRef = reactExports.useRef(value);
  const onChangeRef = reactExports.useRef(onChange);
  useInsertionEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  reactExports.useEffect(() => {
    var _a;
    if (prevValueRef.current !== value) {
      (_a = onChangeRef.current) == null ? void 0 : _a.call(onChangeRef, value);
      prevValueRef.current = value;
    }
  }, [value, prevValueRef]);
  return [value, setValue, onChangeRef];
}
function isFunction(value) {
  return typeof value === "function";
}
// @__NO_SIDE_EFFECTS__
function createSlot(ownerName) {
  const SlotClone = /* @__PURE__ */ createSlotClone(ownerName);
  const Slot2 = reactExports.forwardRef((props, forwardedRef) => {
    const { children, ...slotProps } = props;
    const childrenArray = reactExports.Children.toArray(children);
    const slottable = childrenArray.find(isSlottable);
    if (slottable) {
      const newElement = slottable.props.children;
      const newChildren = childrenArray.map((child) => {
        if (child === slottable) {
          if (reactExports.Children.count(newElement) > 1) return reactExports.Children.only(null);
          return reactExports.isValidElement(newElement) ? newElement.props.children : null;
        } else {
          return child;
        }
      });
      return /* @__PURE__ */ jsxRuntimeExports.jsx(SlotClone, { ...slotProps, ref: forwardedRef, children: reactExports.isValidElement(newElement) ? reactExports.cloneElement(newElement, void 0, newChildren) : null });
    }
    return /* @__PURE__ */ jsxRuntimeExports.jsx(SlotClone, { ...slotProps, ref: forwardedRef, children });
  });
  Slot2.displayName = `${ownerName}.Slot`;
  return Slot2;
}
// @__NO_SIDE_EFFECTS__
function createSlotClone(ownerName) {
  const SlotClone = reactExports.forwardRef((props, forwardedRef) => {
    const { children, ...slotProps } = props;
    if (reactExports.isValidElement(children)) {
      const childrenRef = getElementRef(children);
      const props2 = mergeProps(slotProps, children.props);
      if (children.type !== reactExports.Fragment) {
        props2.ref = forwardedRef ? composeRefs$1(forwardedRef, childrenRef) : childrenRef;
      }
      return reactExports.cloneElement(children, props2);
    }
    return reactExports.Children.count(children) > 1 ? reactExports.Children.only(null) : null;
  });
  SlotClone.displayName = `${ownerName}.SlotClone`;
  return SlotClone;
}
var SLOTTABLE_IDENTIFIER = Symbol("radix.slottable");
function isSlottable(child) {
  return reactExports.isValidElement(child) && typeof child.type === "function" && "__radixId" in child.type && child.type.__radixId === SLOTTABLE_IDENTIFIER;
}
function mergeProps(slotProps, childProps) {
  const overrideProps = { ...childProps };
  for (const propName in childProps) {
    const slotPropValue = slotProps[propName];
    const childPropValue = childProps[propName];
    const isHandler = /^on[A-Z]/.test(propName);
    if (isHandler) {
      if (slotPropValue && childPropValue) {
        overrideProps[propName] = (...args) => {
          const result = childPropValue(...args);
          slotPropValue(...args);
          return result;
        };
      } else if (slotPropValue) {
        overrideProps[propName] = slotPropValue;
      }
    } else if (propName === "style") {
      overrideProps[propName] = { ...slotPropValue, ...childPropValue };
    } else if (propName === "className") {
      overrideProps[propName] = [slotPropValue, childPropValue].filter(Boolean).join(" ");
    }
  }
  return { ...slotProps, ...overrideProps };
}
function getElementRef(element) {
  var _a, _b;
  let getter = (_a = Object.getOwnPropertyDescriptor(element.props, "ref")) == null ? void 0 : _a.get;
  let mayWarn = getter && "isReactWarning" in getter && getter.isReactWarning;
  if (mayWarn) {
    return element.ref;
  }
  getter = (_b = Object.getOwnPropertyDescriptor(element, "ref")) == null ? void 0 : _b.get;
  mayWarn = getter && "isReactWarning" in getter && getter.isReactWarning;
  if (mayWarn) {
    return element.props.ref;
  }
  return element.props.ref || element.ref;
}
var NODES = [
  "a",
  "button",
  "div",
  "form",
  "h2",
  "h3",
  "img",
  "input",
  "label",
  "li",
  "nav",
  "ol",
  "p",
  "select",
  "span",
  "svg",
  "ul"
];
var Primitive = NODES.reduce((primitive, node) => {
  const Slot = /* @__PURE__ */ createSlot(`Primitive.${node}`);
  const Node = reactExports.forwardRef((props, forwardedRef) => {
    const { asChild, ...primitiveProps } = props;
    const Comp = asChild ? Slot : node;
    if (typeof window !== "undefined") {
      window[Symbol.for("radix-ui")] = true;
    }
    return /* @__PURE__ */ jsxRuntimeExports.jsx(Comp, { ...primitiveProps, ref: forwardedRef });
  });
  Node.displayName = `Primitive.${node}`;
  return { ...primitive, [node]: Node };
}, {});
function dispatchDiscreteCustomEvent(target, event) {
  if (target) reactDomExports.flushSync(() => target.dispatchEvent(event));
}
function escapeRegex(term) {
  return term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function filterMessage(text, blocklist) {
  if (!text.trim() || blocklist.length === 0) return text;
  let filtered = text;
  let blocked = false;
  for (const term of blocklist) {
    if (!term.trim()) continue;
    const escaped = escapeRegex(term.trim());
    const wholeWordRegex = new RegExp(`\\b${escaped}\\b`, "gi");
    const partialRegex = new RegExp(escaped, "gi");
    if (wholeWordRegex.test(filtered)) {
      const stars = "*".repeat(term.length);
      filtered = filtered.replace(new RegExp(`\\b${escaped}\\b`, "gi"), stars);
    } else if (partialRegex.test(filtered)) {
      const stars = "*".repeat(term.length);
      filtered = filtered.replace(new RegExp(escaped, "gi"), stars);
    }
    if (new RegExp(`^\\s*${escaped}\\s*$`, "i").test(text)) {
      blocked = true;
    }
  }
  return blocked ? null : filtered;
}
const POLL_INTERVAL_MS = 1e3;
const TYPING_DEBOUNCE_MS = 1500;
const HEARTBEAT_INTERVAL_MS = 15e3;
const HEARTBEAT_MAX_FAILURES = 3;
const MAX_BACKOFF_MS = 5e3;
const BASE_BACKOFF_MS = 1e3;
const MAX_JOIN_RETRIES = 3;
const JOIN_RETRY_DELAY_MS = 2e3;
const QUEUE_POLL_INTERVAL_MS = 1500;
const QUEUE_POLL_MAX_WAIT_MS = 6e4;
function calcBackoff(failures) {
  return Math.min(BASE_BACKOFF_MS * 2 ** (failures - 1), MAX_BACKOFF_MS);
}
function makeChatState(overrides = {}) {
  return {
    status: "idle",
    sessionId: null,
    messages: [],
    isPartnerTyping: false,
    isSelfTyping: false,
    matchedAt: null,
    tags: [],
    videoEnabled: false,
    errorMessage: void 0,
    ...overrides
  };
}
function useChatSession() {
  const backend = useBackend();
  const [state, setState] = reactExports.useState(makeChatState());
  const [blocklist, setBlocklist] = reactExports.useState([]);
  const pollRef = reactExports.useRef(null);
  const heartbeatRef = reactExports.useRef(null);
  const typingTimeoutRef = reactExports.useRef(null);
  const queuePollRef = reactExports.useRef(null);
  const backoffTimeoutRef = reactExports.useRef(null);
  const messageIdCounter = reactExports.useRef(0);
  const pollFailuresRef = reactExports.useRef(0);
  const heartbeatFailuresRef = reactExports.useRef(0);
  const queueStartTimeRef = reactExports.useRef(0);
  const { getBlocklist } = backend;
  reactExports.useEffect(() => {
    if (!backend.ready) return;
    getBlocklist().then(setBlocklist).catch(() => {
    });
  }, [backend.ready, getBlocklist]);
  const stopPolling = reactExports.useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    if (backoffTimeoutRef.current) {
      clearTimeout(backoffTimeoutRef.current);
      backoffTimeoutRef.current = null;
    }
  }, []);
  const stopHeartbeat = reactExports.useCallback(() => {
    if (heartbeatRef.current) {
      clearInterval(heartbeatRef.current);
      heartbeatRef.current = null;
    }
    heartbeatFailuresRef.current = 0;
  }, []);
  const stopQueuePoll = reactExports.useCallback(() => {
    if (queuePollRef.current) {
      clearInterval(queuePollRef.current);
      queuePollRef.current = null;
    }
  }, []);
  const stopAll = reactExports.useCallback(() => {
    stopPolling();
    stopHeartbeat();
    stopQueuePoll();
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
  }, [stopPolling, stopHeartbeat, stopQueuePoll]);
  const startHeartbeat = reactExports.useCallback(() => {
    stopHeartbeat();
    heartbeatFailuresRef.current = 0;
    heartbeatRef.current = setInterval(async () => {
      try {
        await backend.pollTyping();
        heartbeatFailuresRef.current = 0;
      } catch {
        heartbeatFailuresRef.current += 1;
        if (heartbeatFailuresRef.current >= HEARTBEAT_MAX_FAILURES) {
          stopHeartbeat();
          stopPolling();
          setState(
            makeChatState({
              status: "connectionError",
              errorMessage: "Connection lost — try again"
            })
          );
          ue.error("Connection lost — try again", { id: "heartbeat-lost" });
        }
      }
    }, HEARTBEAT_INTERVAL_MS);
  }, [backend, stopHeartbeat, stopPolling]);
  const startPolling = reactExports.useCallback(() => {
    stopPolling();
    pollFailuresRef.current = 0;
    const doPoll = async () => {
      var _a;
      try {
        const [msgResult, typResult] = await Promise.all([
          backend.pollMessages(),
          backend.pollTyping()
        ]);
        pollFailuresRef.current = 0;
        if (msgResult.__kind__ === "Disconnected") {
          stopPolling();
          stopHeartbeat();
          setState((prev) => ({
            ...prev,
            status: "disconnected",
            isPartnerTyping: false,
            errorMessage: void 0
          }));
          ue.info("Partner disconnected.");
          return;
        }
        if (msgResult.__kind__ === "Ok" && ((_a = msgResult.messages) == null ? void 0 : _a.length)) {
          const incoming = msgResult.messages.filter((m) => m.fromPartner).map((m) => {
            const rawText = m.text;
            const filtered = filterMessage(rawText, blocklist);
            return {
              id: messageIdCounter.current++,
              role: "partner",
              text: filtered ?? "[message removed]",
              timestamp: Number(m.timestamp),
              filtered: filtered === null
            };
          });
          if (incoming.length > 0) {
            setState((prev) => ({
              ...prev,
              messages: [...prev.messages, ...incoming]
            }));
          }
        }
        if (typResult.__kind__ === "Ok") {
          setState((prev) => ({
            ...prev,
            isPartnerTyping: typResult.isTyping ?? false
          }));
        }
      } catch {
        pollFailuresRef.current += 1;
        const backoff = calcBackoff(pollFailuresRef.current);
        if (pollFailuresRef.current >= 5) {
          ue.warning("Connection unstable. Trying to reconnect…", {
            id: "poll-unstable"
          });
        }
        if (pollRef.current) {
          clearInterval(pollRef.current);
          pollRef.current = null;
        }
        backoffTimeoutRef.current = setTimeout(() => {
          backoffTimeoutRef.current = null;
          pollRef.current = setInterval(doPoll, POLL_INTERVAL_MS);
        }, backoff);
      }
    };
    pollRef.current = setInterval(doPoll, POLL_INTERVAL_MS);
  }, [backend, blocklist, stopPolling, stopHeartbeat]);
  const pollForMatch = reactExports.useCallback(
    (tags, videoEnabled, onMatch) => {
      stopQueuePoll();
      queueStartTimeRef.current = Date.now();
      setState((prev) => ({
        ...prev,
        status: "queuing",
        errorMessage: void 0
      }));
      queuePollRef.current = setInterval(async () => {
        if (Date.now() - queueStartTimeRef.current > QUEUE_POLL_MAX_WAIT_MS) {
          stopQueuePoll();
          setState(
            makeChatState({
              status: "error",
              errorMessage: "Could not find a match. Please try again."
            })
          );
          ue.error("Could not find a match. Please try again.");
          return;
        }
        try {
          const session = await backend.getMySession();
          if (session && session.status === "matched") {
            stopQueuePoll();
            setState((prev) => ({
              ...prev,
              status: "matched",
              matchedAt: Date.now(),
              tags,
              videoEnabled,
              errorMessage: void 0
            }));
            ue.success("✨ Spark found! You're connected.");
            onMatch();
          }
        } catch {
        }
      }, QUEUE_POLL_INTERVAL_MS);
    },
    [backend, stopQueuePoll]
  );
  const startChat = reactExports.useCallback(
    async (tags, videoEnabled = false) => {
      setState(makeChatState({ status: "queuing", tags, videoEnabled }));
      let lastErr;
      for (let attempt = 0; attempt < MAX_JOIN_RETRIES; attempt++) {
        if (attempt > 0) {
          await new Promise((r) => setTimeout(r, JOIN_RETRY_DELAY_MS));
          ue.info(`Retrying connection… (attempt ${attempt + 1})`);
        }
        try {
          const result = await backend.joinQueue(tags, videoEnabled);
          if (result.__kind__ === "Matched") {
            setState((prev) => ({
              ...prev,
              status: "matched",
              sessionId: result.sessionId ?? null,
              matchedAt: Date.now(),
              errorMessage: void 0
            }));
            ue.success("✨ Spark found! You're connected.");
            startPolling();
            startHeartbeat();
            return;
          }
          pollForMatch(tags, videoEnabled, () => {
            startPolling();
            startHeartbeat();
          });
          return;
        } catch (err) {
          lastErr = err;
        }
      }
      console.error("joinQueue failed after retries:", lastErr);
      setState(
        makeChatState({
          status: "connectionError",
          errorMessage: "Could not connect to Sparkon. Check your connection and try again."
        })
      );
      ue.error(
        "Could not connect to Sparkon. Check your connection and try again."
      );
    },
    [backend, startPolling, startHeartbeat, pollForMatch]
  );
  const sendMessage = reactExports.useCallback(
    async (text) => {
      const filtered = filterMessage(text, blocklist);
      if (filtered === null) {
        ue.warning("Your message was blocked by the content filter.");
        return false;
      }
      const optimistic = {
        id: messageIdCounter.current++,
        role: "self",
        text: filtered,
        timestamp: Date.now()
      };
      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, optimistic]
      }));
      try {
        const result = await backend.sendMessage(filtered);
        if (result.__kind__ === "Filtered") {
          ue.warning("Message was filtered by server moderation.");
        }
        return result.__kind__ === "Ok" || result.__kind__ === "Filtered";
      } catch {
        ue.error("Failed to send message. Check your connection.");
        return false;
      }
    },
    [backend, blocklist]
  );
  const notifyTyping = reactExports.useCallback(() => {
    if (!state.isSelfTyping) {
      setState((prev) => ({ ...prev, isSelfTyping: true }));
      backend.setTyping(true).catch(() => {
      });
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setState((prev) => ({ ...prev, isSelfTyping: false }));
      backend.setTyping(false).catch(() => {
      });
      typingTimeoutRef.current = null;
    }, TYPING_DEBOUNCE_MS);
  }, [backend, state.isSelfTyping]);
  const skip = reactExports.useCallback(
    async (tags, videoEnabled = false) => {
      stopAll();
      setState(makeChatState({ status: "queuing", tags, videoEnabled }));
      let lastErr;
      for (let attempt = 0; attempt < MAX_JOIN_RETRIES; attempt++) {
        if (attempt > 0) {
          await new Promise((r) => setTimeout(r, JOIN_RETRY_DELAY_MS));
        }
        try {
          const result = await backend.skip(tags, videoEnabled);
          if (result.__kind__ === "Matched") {
            setState((prev) => ({
              ...prev,
              status: "matched",
              sessionId: result.sessionId ?? null,
              matchedAt: Date.now(),
              errorMessage: void 0
            }));
            ue.success("✨ New spark found!");
            startPolling();
            startHeartbeat();
            return;
          }
          pollForMatch(tags, videoEnabled, () => {
            startPolling();
            startHeartbeat();
          });
          return;
        } catch (err) {
          lastErr = err;
        }
      }
      console.error("skip failed after retries:", lastErr);
      ue.error("Skip failed. Please try again.");
      setState(
        makeChatState({
          status: "connectionError",
          errorMessage: "Skip failed. Please try again."
        })
      );
    },
    [backend, startPolling, startHeartbeat, stopAll, pollForMatch]
  );
  const disconnect = reactExports.useCallback(async () => {
    stopAll();
    await backend.disconnect().catch(() => {
    });
    setState(makeChatState({ status: "idle" }));
    ue.info("You disconnected.");
  }, [backend, stopAll]);
  const reportMessage = reactExports.useCallback(
    async (messageId, reason) => {
      if (!state.sessionId) return;
      try {
        await backend.reportMessage(state.sessionId, messageId, reason);
        ue.success("Report submitted. Thank you for keeping Sparkon safe.");
      } catch {
        ue.error("Failed to submit report.");
      }
    },
    [backend, state.sessionId]
  );
  reactExports.useEffect(() => {
    return () => {
      stopAll();
    };
  }, [stopAll]);
  return {
    state,
    blocklist,
    startChat,
    sendMessage,
    notifyTyping,
    skip,
    disconnect,
    reportMessage
  };
}
function setRef(ref, value) {
  if (typeof ref === "function") {
    return ref(value);
  } else if (ref !== null && ref !== void 0) {
    ref.current = value;
  }
}
function composeRefs(...refs) {
  return (node) => {
    let hasCleanup = false;
    const cleanups = refs.map((ref) => {
      const cleanup = setRef(ref, node);
      if (!hasCleanup && typeof cleanup === "function") {
        hasCleanup = true;
      }
      return cleanup;
    });
    if (hasCleanup) {
      return () => {
        for (let i = 0; i < cleanups.length; i++) {
          const cleanup = cleanups[i];
          if (typeof cleanup === "function") {
            cleanup();
          } else {
            setRef(refs[i], null);
          }
        }
      };
    }
  };
}
function useComposedRefs(...refs) {
  return reactExports.useCallback(composeRefs(...refs), refs);
}
class PopChildMeasure extends reactExports.Component {
  getSnapshotBeforeUpdate(prevProps) {
    const element = this.props.childRef.current;
    if (isHTMLElement(element) && prevProps.isPresent && !this.props.isPresent && this.props.pop !== false) {
      const parent = element.offsetParent;
      const parentWidth = isHTMLElement(parent) ? parent.offsetWidth || 0 : 0;
      const parentHeight = isHTMLElement(parent) ? parent.offsetHeight || 0 : 0;
      const computedStyle = getComputedStyle(element);
      const size = this.props.sizeRef.current;
      size.height = parseFloat(computedStyle.height);
      size.width = parseFloat(computedStyle.width);
      size.top = element.offsetTop;
      size.left = element.offsetLeft;
      size.right = parentWidth - size.width - size.left;
      size.bottom = parentHeight - size.height - size.top;
    }
    return null;
  }
  /**
   * Required with getSnapshotBeforeUpdate to stop React complaining.
   */
  componentDidUpdate() {
  }
  render() {
    return this.props.children;
  }
}
function PopChild({ children, isPresent, anchorX, anchorY, root, pop }) {
  var _a;
  const id = reactExports.useId();
  const ref = reactExports.useRef(null);
  const size = reactExports.useRef({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0
  });
  const { nonce } = reactExports.useContext(MotionConfigContext);
  const childRef = ((_a = children.props) == null ? void 0 : _a.ref) ?? (children == null ? void 0 : children.ref);
  const composedRef = useComposedRefs(ref, childRef);
  reactExports.useInsertionEffect(() => {
    const { width, height, top, left, right, bottom } = size.current;
    if (isPresent || pop === false || !ref.current || !width || !height)
      return;
    const x = anchorX === "left" ? `left: ${left}` : `right: ${right}`;
    const y = anchorY === "bottom" ? `bottom: ${bottom}` : `top: ${top}`;
    ref.current.dataset.motionPopId = id;
    const style = document.createElement("style");
    if (nonce)
      style.nonce = nonce;
    const parent = root ?? document.head;
    parent.appendChild(style);
    if (style.sheet) {
      style.sheet.insertRule(`
          [data-motion-pop-id="${id}"] {
            position: absolute !important;
            width: ${width}px !important;
            height: ${height}px !important;
            ${x}px !important;
            ${y}px !important;
          }
        `);
    }
    return () => {
      var _a2;
      (_a2 = ref.current) == null ? void 0 : _a2.removeAttribute("data-motion-pop-id");
      if (parent.contains(style)) {
        parent.removeChild(style);
      }
    };
  }, [isPresent]);
  return jsxRuntimeExports.jsx(PopChildMeasure, { isPresent, childRef: ref, sizeRef: size, pop, children: pop === false ? children : reactExports.cloneElement(children, { ref: composedRef }) });
}
const PresenceChild = ({ children, initial, isPresent, onExitComplete, custom, presenceAffectsLayout, mode, anchorX, anchorY, root }) => {
  const presenceChildren = useConstant(newChildrenMap);
  const id = reactExports.useId();
  let isReusedContext = true;
  let context = reactExports.useMemo(() => {
    isReusedContext = false;
    return {
      id,
      initial,
      isPresent,
      custom,
      onExitComplete: (childId) => {
        presenceChildren.set(childId, true);
        for (const isComplete of presenceChildren.values()) {
          if (!isComplete)
            return;
        }
        onExitComplete && onExitComplete();
      },
      register: (childId) => {
        presenceChildren.set(childId, false);
        return () => presenceChildren.delete(childId);
      }
    };
  }, [isPresent, presenceChildren, onExitComplete]);
  if (presenceAffectsLayout && isReusedContext) {
    context = { ...context };
  }
  reactExports.useMemo(() => {
    presenceChildren.forEach((_, key) => presenceChildren.set(key, false));
  }, [isPresent]);
  reactExports.useEffect(() => {
    !isPresent && !presenceChildren.size && onExitComplete && onExitComplete();
  }, [isPresent]);
  children = jsxRuntimeExports.jsx(PopChild, { pop: mode === "popLayout", isPresent, anchorX, anchorY, root, children });
  return jsxRuntimeExports.jsx(PresenceContext.Provider, { value: context, children });
};
function newChildrenMap() {
  return /* @__PURE__ */ new Map();
}
const getChildKey = (child) => child.key || "";
function onlyElements(children) {
  const filtered = [];
  reactExports.Children.forEach(children, (child) => {
    if (reactExports.isValidElement(child))
      filtered.push(child);
  });
  return filtered;
}
const AnimatePresence = ({ children, custom, initial = true, onExitComplete, presenceAffectsLayout = true, mode = "sync", propagate = false, anchorX = "left", anchorY = "top", root }) => {
  const [isParentPresent, safeToRemove] = usePresence(propagate);
  const presentChildren = reactExports.useMemo(() => onlyElements(children), [children]);
  const presentKeys = propagate && !isParentPresent ? [] : presentChildren.map(getChildKey);
  const isInitialRender = reactExports.useRef(true);
  const pendingPresentChildren = reactExports.useRef(presentChildren);
  const exitComplete = useConstant(() => /* @__PURE__ */ new Map());
  const exitingComponents = reactExports.useRef(/* @__PURE__ */ new Set());
  const [diffedChildren, setDiffedChildren] = reactExports.useState(presentChildren);
  const [renderedChildren, setRenderedChildren] = reactExports.useState(presentChildren);
  useIsomorphicLayoutEffect(() => {
    isInitialRender.current = false;
    pendingPresentChildren.current = presentChildren;
    for (let i = 0; i < renderedChildren.length; i++) {
      const key = getChildKey(renderedChildren[i]);
      if (!presentKeys.includes(key)) {
        if (exitComplete.get(key) !== true) {
          exitComplete.set(key, false);
        }
      } else {
        exitComplete.delete(key);
        exitingComponents.current.delete(key);
      }
    }
  }, [renderedChildren, presentKeys.length, presentKeys.join("-")]);
  const exitingChildren = [];
  if (presentChildren !== diffedChildren) {
    let nextChildren = [...presentChildren];
    for (let i = 0; i < renderedChildren.length; i++) {
      const child = renderedChildren[i];
      const key = getChildKey(child);
      if (!presentKeys.includes(key)) {
        nextChildren.splice(i, 0, child);
        exitingChildren.push(child);
      }
    }
    if (mode === "wait" && exitingChildren.length) {
      nextChildren = exitingChildren;
    }
    setRenderedChildren(onlyElements(nextChildren));
    setDiffedChildren(presentChildren);
    return null;
  }
  const { forceRender } = reactExports.useContext(LayoutGroupContext);
  return jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: renderedChildren.map((child) => {
    const key = getChildKey(child);
    const isPresent = propagate && !isParentPresent ? false : presentChildren === renderedChildren || presentKeys.includes(key);
    const onExit = () => {
      if (exitingComponents.current.has(key)) {
        return;
      }
      if (exitComplete.has(key)) {
        exitingComponents.current.add(key);
        exitComplete.set(key, true);
      } else {
        return;
      }
      let isEveryExitComplete = true;
      exitComplete.forEach((isExitComplete) => {
        if (!isExitComplete)
          isEveryExitComplete = false;
      });
      if (isEveryExitComplete) {
        forceRender == null ? void 0 : forceRender();
        setRenderedChildren(pendingPresentChildren.current);
        propagate && (safeToRemove == null ? void 0 : safeToRemove());
        onExitComplete && onExitComplete();
      }
    };
    return jsxRuntimeExports.jsx(PresenceChild, { isPresent, initial: !isInitialRender.current || initial ? void 0 : false, custom, presenceAffectsLayout, mode, root, onExitComplete: isPresent ? void 0 : onExit, anchorX, anchorY, children: child }, key);
  }) });
};
export {
  AnimatePresence as A,
  Camera as C,
  Primitive as P,
  useControllableState as a,
  createContextScope as b,
  composeEventHandlers as c,
  useChatSession as d,
  dispatchDiscreteCustomEvent as e,
  createSlot as f,
  createContext2 as g,
  useLayoutEffect2 as u
};
