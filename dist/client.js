window.__ModuleLoader__.load({
	id: "@averyjohnkucan-arch/dsh-web-search-public",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		// src/client/settings-page.tsx
		/**
		* Management page for the credential-free public web search provider. Renders
		* the Host settings form for the plugin row and writes only fields whose value
		* changed; the Host validates each write and applies it live.
		*/
		const ENGINE_OPTIONS = [
			{
				id: "startpage",
				label: "Startpage"
			},
			{
				id: "duckduckgo",
				label: "DuckDuckGo"
			},
			{
				id: "ecosia",
				label: "Ecosia"
			},
			{
				id: "google",
				label: "Google"
			},
			{
				id: "mojeek",
				label: "Mojeek"
			}
		];
		const DEADLINE_FIELDS = [
			{
				key: "timeoutMs",
				label: "Per-engine timeout (ms)",
				hint: "Transport timeout for each engine request.",
				min: 1e3
			},
			{
				key: "softDeadlineMs",
				label: "Soft deadline (ms)",
				hint: "Return once all engines settle, or when this budget passes with at least one successful engine.",
				min: 1
			},
			{
				key: "hardDeadlineMs",
				label: "Hard deadline (ms)",
				hint: "Overall budget across retries and backoff. Must be at least the soft deadline.",
				min: 1
			}
		];
		const RETRY_FIELDS = [
			{
				key: "maxRetries",
				label: "Max retries",
				hint: "Whole-fan-out retries after retryable transport failures. 0 disables.",
				min: 0
			},
			{
				key: "retryDelayMs",
				label: "Retry delay (ms)",
				hint: "Base delay before the first retry; doubles per attempt.",
				min: 1
			},
			{
				key: "failureCooldownMs",
				label: "Failure cooldown (ms)",
				hint: "Fast-fail window after every engine fails. 0 disables.",
				min: 0
			},
			{
				key: "engineBackoffMs",
				label: "Engine backoff (ms)",
				hint: "Base circuit-breaker window for a challenging or rate-limiting engine. 0 disables.",
				min: 0
			},
			{
				key: "maxEngineBackoffMs",
				label: "Max engine backoff (ms)",
				hint: "Cap for the doubled breaker window. Must be at least the engine backoff.",
				min: 0
			},
			{
				key: "maxConcurrentPerEngine",
				label: "Max concurrent per engine",
				hint: "In-flight operations allowed per engine across concurrent searches. 0 disables the limiter.",
				min: 0
			}
		];
		const OUTPUT_FIELDS = [{
			key: "snippetMaxChars",
			label: "Max snippet characters",
			hint: "Cap each returned source snippet (including the trailing ellipsis) to save model tokens. 0 disables truncation.",
			min: 0
		}];
		const ALL_NUMERIC_FIELDS = [
			...DEADLINE_FIELDS,
			...RETRY_FIELDS,
			...OUTPUT_FIELDS
		];
		const FIELD_KEYS = [
			"engines",
			"userAgent",
			"timeoutMs",
			"softDeadlineMs",
			"hardDeadlineMs",
			"maxRetries",
			"retryDelayMs",
			"failureCooldownMs",
			"engineBackoffMs",
			"maxEngineBackoffMs",
			"relaxPositiveConstraints",
			"maxConcurrentPerEngine",
			"snippetMaxChars"
		];
		function toDraft(value) {
			return {
				engines: [...value.engines],
				userAgent: value.userAgent,
				relaxPositiveConstraints: value.relaxPositiveConstraints,
				timeoutMs: String(value.timeoutMs),
				softDeadlineMs: String(value.softDeadlineMs),
				hardDeadlineMs: String(value.hardDeadlineMs),
				maxRetries: String(value.maxRetries),
				retryDelayMs: String(value.retryDelayMs),
				failureCooldownMs: String(value.failureCooldownMs),
				engineBackoffMs: String(value.engineBackoffMs),
				maxEngineBackoffMs: String(value.maxEngineBackoffMs),
				maxConcurrentPerEngine: String(value.maxConcurrentPerEngine),
				snippetMaxChars: String(value.snippetMaxChars)
			};
		}
		/** Parse and cross-validate the editable draft before writing it to the Host. */
		function validate(draft) {
			const errors = {};
			const numbers = {};
			for (const spec of ALL_NUMERIC_FIELDS) {
				const raw = draft[spec.key].trim();
				if (!/^\d+$/.test(raw)) {
					errors[spec.key] = "Enter a whole number.";
					continue;
				}
				const parsed = Number(raw);
				if (!Number.isSafeInteger(parsed)) {
					errors[spec.key] = "Enter a whole number.";
					continue;
				}
				if (parsed < spec.min) {
					errors[spec.key] = `Must be at least ${spec.min}.`;
					continue;
				}
				numbers[spec.key] = parsed;
			}
			if (draft.engines.length === 0) errors.engines = "Select at least one engine.";
			if (draft.userAgent.trim().length === 0) errors.userAgent = "Enter a User-Agent value.";
			const hard = numbers.hardDeadlineMs;
			const soft = numbers.softDeadlineMs;
			if (hard !== void 0 && soft !== void 0 && hard < soft) errors.hardDeadlineMs = "Must be at least the soft deadline.";
			const maxBackoff = numbers.maxEngineBackoffMs;
			const backoff = numbers.engineBackoffMs;
			if (maxBackoff !== void 0 && backoff !== void 0 && maxBackoff < backoff) errors.maxEngineBackoffMs = "Must be at least the engine backoff.";
			if (Object.keys(errors).length > 0) return { errors };
			return {
				errors,
				values: {
					engines: [...draft.engines],
					userAgent: draft.userAgent.trim(),
					relaxPositiveConstraints: draft.relaxPositiveConstraints,
					timeoutMs: numbers.timeoutMs,
					softDeadlineMs: numbers.softDeadlineMs,
					hardDeadlineMs: numbers.hardDeadlineMs,
					maxRetries: numbers.maxRetries,
					retryDelayMs: numbers.retryDelayMs,
					failureCooldownMs: numbers.failureCooldownMs,
					engineBackoffMs: numbers.engineBackoffMs,
					maxEngineBackoffMs: numbers.maxEngineBackoffMs,
					maxConcurrentPerEngine: numbers.maxConcurrentPerEngine,
					snippetMaxChars: numbers.snippetMaxChars
				}
			};
		}
		function buildOps(values, current) {
			const ops = [];
			for (const key of FIELD_KEYS) {
				const left = values[key];
				const right = current[key];
				if (!(Array.isArray(left) && Array.isArray(right) ? left.length === right.length && left.every((item, index) => item === right[index]) : left === right)) ops.push({
					op: "set",
					path: [key],
					value: left
				});
			}
			return ops;
		}
		const STYLES = `
.dsh-wsp-settings {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
  max-width: 860px;
  color: var(--dsw-alias-label-primary, inherit);
  font-family: var(--dsw-font-family, inherit);
  font-size: 13px;
  line-height: 1.45;
}
.dsh-wsp-settings * { box-sizing: border-box; }
.dsh-wsp-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 18px;
  background: var(--dsw-alias-settings-card-fill, var(--dsw-alias-bg-layer-2, transparent));
  border: 0.5px solid var(--dsw-alias-settings-card-stroke, var(--dsw-alias-border-l4, rgba(127, 127, 127, 0.25)));
  border-radius: var(--dsw-radius-lg, 16px);
}
.dsh-wsp-card h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
}
.dsh-wsp-card p { margin: 0; }
.dsh-wsp-intro { gap: 6px; }
.dsh-wsp-muted { color: var(--dsw-alias-label-secondary, inherit); }
.dsh-wsp-engines {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 8px;
}
.dsh-wsp-check {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: var(--dsw-alias-label-primary, inherit);
}
.dsh-wsp-check input {
  width: 15px;
  height: 15px;
  margin: 0;
  accent-color: var(--dsw-alias-button-primary-fill, var(--dsw-alias-link, #4d7ef2));
}
.dsh-wsp-check code {
  color: var(--dsw-alias-label-tertiary, inherit);
  font-size: 11px;
}
.dsh-wsp-check-wide { align-items: flex-start; }
.dsh-wsp-check-wide input { margin-top: 2px; }
.dsh-wsp-check-wide > span { display: flex; flex-direction: column; gap: 2px; }
.dsh-wsp-fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px 18px;
}
.dsh-wsp-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.dsh-wsp-field-wide { grid-column: 1 / -1; }
.dsh-wsp-field label { font-weight: 500; color: var(--dsw-alias-label-primary, inherit); }
.dsh-wsp-input, .dsh-wsp-field textarea {
  width: 100%;
  min-height: 32px;
  padding: 7px 9px;
  border: 0.5px solid var(--dsw-alias-border-l3, rgba(127, 127, 127, 0.35));
  border-radius: var(--dsw-radius-sm, 8px);
  background: transparent;
  color: var(--dsw-alias-label-primary, inherit);
  font: inherit;
}
.dsh-wsp-field textarea {
  resize: vertical;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
}
.dsh-wsp-input:focus-visible, .dsh-wsp-field textarea:focus-visible, .dsh-wsp-button:focus-visible, .dsh-wsp-check input:focus-visible {
  outline: 2px solid var(--dsw-alias-link, #4d7ef2);
  outline-offset: 1px;
}
.dsh-wsp-input[aria-invalid="true"], .dsh-wsp-field textarea[aria-invalid="true"] {
  border-color: var(--dsw-alias-state-error-primary, #d94b4b);
}
.dsh-wsp-input:disabled, .dsh-wsp-field textarea:disabled, .dsh-wsp-check input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.dsh-wsp-hint { color: var(--dsw-alias-label-secondary, inherit); font-size: 12px; line-height: 1.4; }
.dsh-wsp-error { color: var(--dsw-alias-state-error-primary, #d94b4b); font-size: 12px; }
.dsh-wsp-success { color: var(--dsw-alias-state-success-primary, #1f9d55); font-size: 12px; }
.dsh-wsp-order { color: var(--dsw-alias-label-secondary, inherit); font-size: 12px; }
.dsh-wsp-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
}
.dsh-wsp-status { margin-right: auto; min-height: 18px; }
.dsh-wsp-button {
  padding: 6px 12px;
  border: 0.5px solid var(--dsw-alias-border-l3, rgba(127, 127, 127, 0.35));
  border-radius: var(--dsw-radius-sm, 8px);
  background: transparent;
  color: var(--dsw-alias-label-primary, inherit);
  font: inherit;
  font-weight: 500;
  cursor: pointer;
}
.dsh-wsp-button:disabled { opacity: 0.45; cursor: not-allowed; }
.dsh-wsp-button-primary {
  border-color: transparent;
  background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-link, #3b6cd4));
  color: var(--dsw-alias-label-primary-foreground, #fff);
}
@media (hover: hover) {
  .dsh-wsp-button:hover:not(:disabled) {
    background: var(--dsw-alias-button-ghost-active-hover, rgba(127, 127, 127, 0.12));
  }
  .dsh-wsp-button-primary:hover:not(:disabled) {
    background: var(--dsw-alias-button-primary-hover, var(--dsw-alias-button-primary-fill, #305bb8));
  }
}
`;
		/**
		* Render the Public web search settings page.
		* @param props - Host settings form for the plugin row.
		* @returns Page content for the Settings section or Plugins row page.
		*/
		function WebSearchSettingsPage({ form }) {
			const subscribe = (0, react.useCallback)((listener) => form.subscribe(listener), [form]);
			const getSnapshot = (0, react.useCallback)(() => form.getSnapshot(), [form]);
			const snapshot = (0, react.useSyncExternalStore)(subscribe, getSnapshot);
			const baseId = (0, react.useId)();
			const [draft, setDraft] = (0, react.useState)(null);
			const [busy, setBusy] = (0, react.useState)(false);
			const [notice, setNotice] = (0, react.useState)(null);
			const revision = snapshot.revision;
			(0, react.useEffect)(() => {
				if (snapshot.status !== "ready" || snapshot.value === void 0) return;
				setDraft(toDraft(snapshot.value));
			}, [
				revision,
				snapshot.status,
				snapshot.value
			]);
			const validation = (0, react.useMemo)(() => draft === null ? { errors: {} } : validate(draft), [draft]);
			const currentConfig = snapshot.status === "ready" ? snapshot.value : void 0;
			const ops = (0, react.useMemo)(() => validation.values !== void 0 && currentConfig !== void 0 ? buildOps(validation.values, currentConfig) : [], [validation, currentConfig]);
			const overridden = (0, react.useMemo)(() => {
				const user = snapshot.user;
				if (typeof user !== "object" || user === null || Array.isArray(user)) return [];
				return FIELD_KEYS.filter((key) => Object.hasOwn(user, key));
			}, [snapshot.user]);
			const editable = snapshot.status === "ready" && snapshot.writable && revision !== void 0 && !busy;
			const canSave = editable && validation.values !== void 0 && ops.length > 0;
			const canReset = editable && overridden.length > 0;
			const setField = (key, value) => {
				setNotice(null);
				setDraft((current) => current === null ? current : {
					...current,
					[key]: value
				});
			};
			const toggleEngine = (id, checked) => {
				setNotice(null);
				setDraft((current) => {
					if (current === null) return current;
					if (checked) return current.engines.includes(id) ? current : {
						...current,
						engines: [...current.engines, id]
					};
					return {
						...current,
						engines: current.engines.filter((engine) => engine !== id)
					};
				});
			};
			const runMutation = async (operations, success) => {
				if (revision === void 0) return;
				setBusy(true);
				setNotice(null);
				try {
					const ok = await form.mutate(operations, revision);
					setNotice(ok ? {
						kind: "success",
						text: success
					} : {
						kind: "error",
						text: "Save was rejected; the latest Host values were reloaded."
					});
				} catch (error) {
					setNotice({
						kind: "error",
						text: `Save failed: ${error instanceof Error ? error.message : String(error)}`
					});
				} finally {
					setBusy(false);
				}
			};
			const save = () => {
				if (canSave) runMutation(ops, "Saved. New searches use the updated configuration.");
			};
			const reset = () => {
				if (!canReset) return;
				runMutation(overridden.map((key) => ({
					op: "unset",
					path: [key]
				})), "Overrides cleared.");
			};
			if (snapshot.status === "unavailable") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-wsp-settings",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: STYLES }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", {
					className: "dsh-wsp-card",
					role: "status",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: "This profile does not expose the web-search-public configuration form. Ensure the plugin is installed and enabled." })
				})]
			});
			if (draft === null) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-wsp-settings",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: STYLES }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", {
					className: "dsh-wsp-card",
					role: "status",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: "Loading configuration…" })
				})]
			});
			const renderNumericField = (spec) => {
				const id = `${baseId}-${spec.key}`;
				const error = validation.errors[spec.key];
				const hintId = `${id}-hint`;
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-wsp-field",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							htmlFor: id,
							children: spec.label
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							id,
							className: "dsh-wsp-input",
							type: "number",
							inputMode: "numeric",
							step: 1,
							min: spec.min,
							value: draft[spec.key],
							disabled: !editable,
							"aria-invalid": error !== void 0,
							"aria-describedby": hintId,
							onChange: (event) => {
								setField(spec.key, event.target.value);
							}
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							id: hintId,
							className: "dsh-wsp-hint",
							children: spec.hint
						}),
						error === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-wsp-error",
							role: "alert",
							children: error
						})
					]
				}, spec.key);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-wsp-settings",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: STYLES }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dsh-wsp-card dsh-wsp-intro",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: "Configure the credential-free public web search provider. Changes apply to the next search; in-flight searches finish with the previous configuration." }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
								className: "dsh-wsp-muted",
								children: [
									"To route ",
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: "web_search" }),
									" through this provider, select ",
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: "Public web search" }),
									" under",
									" ",
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: "Plugins → Built-in plugin settings → Web search and fetch" }),
									"."
								]
							}),
							snapshot.writable ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dsh-wsp-error",
								role: "status",
								children: "This configuration is read-only in the current profile."
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dsh-wsp-card",
						"aria-labelledby": `${baseId}-engines`,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
								id: `${baseId}-engines`,
								children: "Search engines"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dsh-wsp-hint",
								children: "Selected engines are queried in parallel. Their order breaks consensus ties; at least one is required."
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-wsp-engines",
								role: "group",
								"aria-label": "Search engines",
								children: ENGINE_OPTIONS.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: "dsh-wsp-check",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: draft.engines.includes(option.id),
											disabled: !editable,
											onChange: (event) => {
												toggleEngine(option.id, event.target.checked);
											}
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: option.label }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: option.id })
									]
								}, option.id))
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
								className: "dsh-wsp-order",
								children: ["Fan-out order: ", draft.engines.length > 0 ? draft.engines.map((id) => ENGINE_OPTIONS.find((option) => option.id === id)?.label ?? id).join(" → ") : "none"]
							}),
							validation.errors.engines === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dsh-wsp-error",
								role: "alert",
								children: validation.errors.engines
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dsh-wsp-card",
						"aria-labelledby": `${baseId}-deadlines`,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
							id: `${baseId}-deadlines`,
							children: "Aggregate deadlines"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-wsp-fields",
							children: DEADLINE_FIELDS.map(renderNumericField)
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dsh-wsp-card",
						"aria-labelledby": `${baseId}-retries`,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
							id: `${baseId}-retries`,
							children: "Retries and circuit breaker"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-wsp-fields",
							children: RETRY_FIELDS.map(renderNumericField)
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dsh-wsp-card",
						"aria-labelledby": `${baseId}-output`,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
							id: `${baseId}-output`,
							children: "Result output"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-wsp-fields",
							children: OUTPUT_FIELDS.map(renderNumericField)
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dsh-wsp-card",
						"aria-labelledby": `${baseId}-behavior`,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
								id: `${baseId}-behavior`,
								children: "Query behavior"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: "dsh-wsp-check dsh-wsp-check-wide",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: draft.relaxPositiveConstraints,
									disabled: !editable,
									onChange: (event) => {
										setField("relaxPositiveConstraints", event.target.checked);
									}
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: "Relax positive constraints" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-wsp-hint",
									children: "When site:, inurl:, intitle:, intext:, or filetype: would remove every result, keep matches and report the relaxation in result notices. Negative filters are never relaxed."
								})] })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-wsp-field dsh-wsp-field-wide",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										htmlFor: `${baseId}-userAgent`,
										children: "User-Agent"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
										id: `${baseId}-userAgent`,
										rows: 2,
										value: draft.userAgent,
										disabled: !editable,
										"aria-invalid": validation.errors.userAgent !== void 0,
										onChange: (event) => {
											setField("userAgent", event.target.value);
										}
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dsh-wsp-hint",
										children: "Sent with each request to the public engines."
									}),
									validation.errors.userAgent === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dsh-wsp-error",
										role: "alert",
										children: validation.errors.userAgent
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-wsp-actions",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-wsp-status",
								role: "status",
								"aria-live": "polite",
								children: notice === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: notice.kind === "error" ? "dsh-wsp-error" : "dsh-wsp-success",
									children: notice.text
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-wsp-button",
								disabled: !canReset,
								onClick: reset,
								children: overridden.length > 0 ? `Reset ${overridden.length} override${overridden.length === 1 ? "" : "s"}` : "Reset overrides"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-wsp-button dsh-wsp-button-primary",
								disabled: !canSave,
								onClick: save,
								children: busy ? "Saving…" : "Save changes"
							})
						]
					})
				]
			});
		}
		// src/client/index.ts
		/**
		* Browser half for `@hy-sde-org/dsh-web-search-public`: registers the Public
		* web search settings page, backed by the Host settings form for the
		* `web-search-public-npm` row. The DSH client module system serves this bundle
		* through the package's `dsh.client` manifest and `./client` export.
		*/
		/** Host Loader row id declared by `cordis.patch.yml`; settings forms use this entry id. */
		const ROW_ID = "web-search-public-npm";
		/** Settings section id used by Settings navigation and the Plugins page row claim. */
		const SECTION_ID = "web-search-public";
		/** Required browser services: slot registration and the shared config-form mirror. */
		const inject = ["slots", "configForms"];
		/**
		* Register the plugin's settings page. `ctx.slots.inject` waits for the
		* Settings shell to declare `settings.section`; the registration also leaves
		* when the plugin row is disabled or the page is replaced.
		* @param ctx - client plugin context.
		*/
		function apply(ctx) {
			const form = ctx.configForms.get(ROW_ID);
			const Surface = (_props) => (0, react.createElement)(WebSearchSettingsPage, { form });
			ctx.effect(() => ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: SECTION_ID,
				order: 60,
				label: () => "Public web search"
			}, Surface)), "web-search-public: settings page");
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map