import { importShared } from './__federation_fn_import-JrT3xvdd.js';

const _export_sfc = (sfc, props) => {
  const target = sfc.__vccOpts || sfc;
  for (const [key, val] of props) {
    target[key] = val;
  }
  return target;
};

const {defineComponent:_defineComponent$1} = await importShared('vue');

const {resolveComponent:_resolveComponent$1,createVNode:_createVNode$1,createElementVNode:_createElementVNode$1,toDisplayString:_toDisplayString$1,renderList:_renderList$1,Fragment:_Fragment$1,openBlock:_openBlock$1,createElementBlock:_createElementBlock$1,createBlock:_createBlock$1,createCommentVNode:_createCommentVNode$1,normalizeClass:_normalizeClass$1,withKeys:_withKeys,createTextVNode:_createTextVNode$1,withCtx:_withCtx$1} = await importShared('vue');

const _hoisted_1$1 = { class: "mv-dialog__header" };
const _hoisted_2$1 = { class: "d-flex align-center ga-2 min-w-0" };
const _hoisted_3$1 = { class: "mv-picker-badge" };
const _hoisted_4$1 = { class: "mv-picker-title text-truncate" };
const _hoisted_5$1 = { class: "mv-picker-toolbar" };
const _hoisted_6$1 = {
  key: 0,
  class: "mv-picker-crumbs"
};
const _hoisted_7$1 = ["disabled", "onClick"];
const _hoisted_8$1 = { class: "mv-picker-body" };
const _hoisted_9$1 = {
  key: 1,
  class: "mv-picker-loading"
};
const _hoisted_10$1 = {
  key: 2,
  class: "mv-picker-empty"
};
const _hoisted_11$1 = {
  key: 3,
  class: "mv-picker-list"
};
const _hoisted_12$1 = ["onClick"];
const _hoisted_13$1 = { class: "mv-picker-row__lead" };
const _hoisted_14$1 = { class: "mv-picker-row__name" };
const _hoisted_15$1 = { class: "mv-picker-foot" };
const _hoisted_16$1 = ["title"];
const _hoisted_17$1 = { class: "d-flex align-center ga-2 flex-shrink-0" };
const {computed,ref: ref$1,watch: watch$1} = await importShared('vue');

const _sfc_main$1 = /* @__PURE__ */ _defineComponent$1({
  __name: "MvDirPickerDialog",
  props: {
    modelValue: { type: Boolean },
    api: {},
    pluginId: {},
    mode: {},
    initialPath: {},
    initialStorage: {},
    drives: {},
    title: {}
  },
  emits: ["update:modelValue", "select"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const currentPath = ref$1("/");
    const currentStorage = ref$1("115-default");
    const items = ref$1([]);
    const loading = ref$1(false);
    const error = ref$1("");
    const manualEdit = ref$1(false);
    const manualInput = ref$1("/");
    const dialogTitle = computed(() => {
      if (props.title) return props.title;
      return props.mode === "local" ? "选择 Muvyo 本地目录" : "选择 115 网盘路径";
    });
    const rootLabel = computed(() => props.mode === "local" ? "根目录" : "我的网盘");
    const breadcrumbs = computed(() => {
      const clean = normalizePath(currentPath.value);
      const segs = clean.split("/").filter(Boolean);
      const list = [
        { label: rootLabel.value, path: "/", isCurrent: segs.length === 0 }
      ];
      let acc = "";
      segs.forEach((seg, idx) => {
        acc += `/${seg}`;
        list.push({
          label: seg,
          path: acc,
          isCurrent: idx === segs.length - 1
        });
      });
      return list;
    });
    const canGoUp = computed(() => normalizePath(currentPath.value) !== "/");
    const driveOptions = computed(() => {
      const list = Array.isArray(props.drives) ? props.drives : [];
      if (list.length > 0) {
        return list.map((d) => ({ title: `${d.name || d.slug} (${d.slug})`, value: d.slug }));
      }
      return [{ title: currentStorage.value || "115-default", value: currentStorage.value || "115-default" }];
    });
    function normalizePath(raw) {
      const s = String(raw || "").trim().replace(/\\/g, "/");
      if (!s || s === "/") return "/";
      const noDup = s.replace(/\/+/g, "/");
      const prefixed = noDup.startsWith("/") ? noDup : `/${noDup}`;
      return prefixed.length > 1 ? prefixed.replace(/\/+$/, "") : prefixed;
    }
    async function loadDir(targetPath) {
      if (!props.api?.get) return;
      const nextPath = normalizePath(targetPath ?? currentPath.value);
      currentPath.value = nextPath;
      manualInput.value = nextPath;
      loading.value = true;
      error.value = "";
      try {
        const query = new URLSearchParams({
          mode: props.mode,
          path: nextPath
        });
        if (props.mode === "cloud" && currentStorage.value) {
          query.set("storage", currentStorage.value);
        }
        const res = await props.api.get(`plugin/${props.pluginId}/browse?${query.toString()}`);
        if (res?.success && res.data) {
          currentPath.value = normalizePath(res.data.current_path || nextPath);
          manualInput.value = currentPath.value;
          items.value = Array.isArray(res.data.items) ? res.data.items : [];
        } else {
          items.value = [];
          error.value = res?.message || "浏览目录失败";
        }
      } catch (err) {
        items.value = [];
        error.value = err?.message || "浏览目录请求异常";
      } finally {
        loading.value = false;
      }
    }
    function goUp() {
      if (!canGoUp.value) return;
      const segs = normalizePath(currentPath.value).split("/").filter(Boolean);
      segs.pop();
      loadDir(segs.length ? `/${segs.join("/")}` : "/");
    }
    function enterDir(item) {
      if (!item.is_dir || !item.path) return;
      loadDir(item.path);
    }
    function submitManualPath() {
      manualEdit.value = false;
      loadDir(manualInput.value);
    }
    function handleStorageChange(slug) {
      currentStorage.value = slug || "115-default";
      loadDir("/");
    }
    function confirmSelect() {
      emit("select", {
        path: normalizePath(currentPath.value),
        storage: props.mode === "cloud" ? currentStorage.value : void 0
      });
      emit("update:modelValue", false);
    }
    function close() {
      emit("update:modelValue", false);
    }
    watch$1(
      () => props.modelValue,
      (open) => {
        if (open) {
          manualEdit.value = false;
          currentStorage.value = props.initialStorage || "115-default";
          currentPath.value = normalizePath(props.initialPath || "/");
          loadDir(currentPath.value);
        }
      }
    );
    return (_ctx, _cache) => {
      const _component_VIcon = _resolveComponent$1("VIcon");
      const _component_VBtn = _resolveComponent$1("VBtn");
      const _component_VTextField = _resolveComponent$1("VTextField");
      const _component_VSelect = _resolveComponent$1("VSelect");
      const _component_VAlert = _resolveComponent$1("VAlert");
      const _component_VProgressCircular = _resolveComponent$1("VProgressCircular");
      const _component_VCard = _resolveComponent$1("VCard");
      const _component_VDialog = _resolveComponent$1("VDialog");
      return _openBlock$1(), _createBlock$1(_component_VDialog, {
        "model-value": __props.modelValue,
        "max-width": "640",
        "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => emit("update:modelValue", $event))
      }, {
        default: _withCtx$1(() => [
          _createVNode$1(_component_VCard, { class: "mv-dialog mv-picker-card" }, {
            default: _withCtx$1(() => [
              _createElementVNode$1("div", _hoisted_1$1, [
                _createElementVNode$1("div", _hoisted_2$1, [
                  _createElementVNode$1("span", _hoisted_3$1, [
                    _createVNode$1(_component_VIcon, {
                      icon: __props.mode === "local" ? "mdi-folder-outline" : "mdi-cloud-outline",
                      size: "16"
                    }, null, 8, ["icon"])
                  ]),
                  _createElementVNode$1("span", _hoisted_4$1, _toDisplayString$1(dialogTitle.value), 1)
                ]),
                _createVNode$1(_component_VBtn, {
                  icon: "mdi-close",
                  size: "small",
                  variant: "text",
                  onClick: close
                })
              ]),
              _createElementVNode$1("div", _hoisted_5$1, [
                _createVNode$1(_component_VBtn, {
                  icon: "mdi-arrow-up",
                  size: "x-small",
                  variant: "tonal",
                  disabled: !canGoUp.value || loading.value,
                  title: "返回上级目录",
                  onClick: goUp
                }, null, 8, ["disabled"]),
                !manualEdit.value ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_6$1, [
                  (_openBlock$1(true), _createElementBlock$1(_Fragment$1, null, _renderList$1(breadcrumbs.value, (crumb, idx) => {
                    return _openBlock$1(), _createElementBlock$1(_Fragment$1, {
                      key: crumb.path
                    }, [
                      idx > 0 ? (_openBlock$1(), _createBlock$1(_component_VIcon, {
                        key: 0,
                        icon: "mdi-chevron-right",
                        size: "14",
                        class: "mv-picker-sep"
                      })) : _createCommentVNode$1("", true),
                      _createElementVNode$1("button", {
                        type: "button",
                        class: _normalizeClass$1(["mv-picker-crumb", { "is-current": crumb.isCurrent }]),
                        disabled: crumb.isCurrent || loading.value,
                        onClick: ($event) => loadDir(crumb.path)
                      }, _toDisplayString$1(crumb.label), 11, _hoisted_7$1)
                    ], 64);
                  }), 128))
                ])) : (_openBlock$1(), _createBlock$1(_component_VTextField, {
                  key: 1,
                  modelValue: manualInput.value,
                  "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => manualInput.value = $event),
                  density: "compact",
                  variant: "outlined",
                  "hide-details": "",
                  placeholder: "输入目录路径后回车",
                  class: "flex-grow-1",
                  onKeyup: _withKeys(submitManualPath, ["enter"])
                }, null, 8, ["modelValue"])),
                __props.mode === "cloud" && driveOptions.value.length > 1 ? (_openBlock$1(), _createBlock$1(_component_VSelect, {
                  key: 2,
                  "model-value": currentStorage.value,
                  items: driveOptions.value,
                  "item-title": "title",
                  "item-value": "value",
                  density: "compact",
                  variant: "outlined",
                  "hide-details": "",
                  style: { "max-width": "150px" },
                  "onUpdate:modelValue": handleStorageChange
                }, null, 8, ["model-value", "items"])) : _createCommentVNode$1("", true),
                _createVNode$1(_component_VBtn, {
                  icon: manualEdit.value ? "mdi-check" : "mdi-pencil",
                  size: "x-small",
                  variant: "text",
                  title: manualEdit.value ? "跳转到输入路径" : "手动输入路径",
                  onClick: _cache[1] || (_cache[1] = ($event) => manualEdit.value ? submitManualPath() : manualEdit.value = true)
                }, null, 8, ["icon", "title"]),
                _createVNode$1(_component_VBtn, {
                  icon: "mdi-refresh",
                  size: "x-small",
                  variant: "text",
                  loading: loading.value,
                  title: "刷新当前目录",
                  onClick: _cache[2] || (_cache[2] = ($event) => loadDir(currentPath.value))
                }, null, 8, ["loading"])
              ]),
              _createElementVNode$1("div", _hoisted_8$1, [
                error.value ? (_openBlock$1(), _createBlock$1(_component_VAlert, {
                  key: 0,
                  type: "error",
                  variant: "tonal",
                  density: "compact",
                  class: "mb-2"
                }, {
                  default: _withCtx$1(() => [
                    _createTextVNode$1(_toDisplayString$1(error.value), 1)
                  ]),
                  _: 1
                })) : _createCommentVNode$1("", true),
                loading.value ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_9$1, [
                  _createVNode$1(_component_VProgressCircular, {
                    indeterminate: "",
                    size: "26",
                    width: "2",
                    color: "primary"
                  }),
                  _cache[4] || (_cache[4] = _createElementVNode$1("span", { class: "text-caption text-medium-emphasis" }, "正在加载目录列表...", -1))
                ])) : !items.value.length ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_10$1, [
                  _createVNode$1(_component_VIcon, {
                    icon: "mdi-folder-open-outline",
                    size: "26"
                  }),
                  _cache[5] || (_cache[5] = _createElementVNode$1("span", { class: "text-caption" }, "当前目录下暂无子文件夹", -1))
                ])) : (_openBlock$1(), _createElementBlock$1("div", _hoisted_11$1, [
                  (_openBlock$1(true), _createElementBlock$1(_Fragment$1, null, _renderList$1(items.value, (item) => {
                    return _openBlock$1(), _createElementBlock$1("button", {
                      key: item.path,
                      type: "button",
                      class: "mv-picker-row",
                      onClick: ($event) => enterDir(item)
                    }, [
                      _createElementVNode$1("span", _hoisted_13$1, [
                        _createVNode$1(_component_VIcon, {
                          icon: "mdi-folder-outline",
                          size: "18",
                          class: "mv-picker-row__icon"
                        }),
                        _createElementVNode$1("span", _hoisted_14$1, _toDisplayString$1(item.name), 1)
                      ]),
                      _createVNode$1(_component_VIcon, {
                        icon: "mdi-chevron-right",
                        size: "16",
                        class: "mv-picker-row__arrow"
                      })
                    ], 8, _hoisted_12$1);
                  }), 128))
                ]))
              ]),
              _createElementVNode$1("div", _hoisted_15$1, [
                _createElementVNode$1("code", {
                  class: "mv-picker-current",
                  title: currentPath.value
                }, _toDisplayString$1(currentPath.value), 9, _hoisted_16$1),
                _createElementVNode$1("div", _hoisted_17$1, [
                  _createVNode$1(_component_VBtn, {
                    size: "small",
                    variant: "text",
                    onClick: close
                  }, {
                    default: _withCtx$1(() => [..._cache[6] || (_cache[6] = [
                      _createTextVNode$1("取消", -1)
                    ])]),
                    _: 1
                  }),
                  _createVNode$1(_component_VBtn, {
                    size: "small",
                    color: "primary",
                    variant: "flat",
                    disabled: loading.value,
                    onClick: confirmSelect
                  }, {
                    default: _withCtx$1(() => [..._cache[7] || (_cache[7] = [
                      _createTextVNode$1(" 选择当前目录 ", -1)
                    ])]),
                    _: 1
                  }, 8, ["disabled"])
                ])
              ])
            ]),
            _: 1
          })
        ]),
        _: 1
      }, 8, ["model-value"]);
    };
  }
});

const MvDirPickerDialog = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-12d85b47"]]);

const {defineComponent:_defineComponent} = await importShared('vue');

const {resolveComponent:_resolveComponent,createVNode:_createVNode,createElementVNode:_createElementVNode,openBlock:_openBlock,createElementBlock:_createElementBlock,createCommentVNode:_createCommentVNode,createTextVNode:_createTextVNode,normalizeClass:_normalizeClass,withCtx:_withCtx,toDisplayString:_toDisplayString,renderList:_renderList,Fragment:_Fragment,withModifiers:_withModifiers,createBlock:_createBlock} = await importShared('vue');

const _hoisted_1 = {
  key: 0,
  class: "mv-cfg__standalone-header"
};
const _hoisted_2 = { class: "d-flex align-center ga-2" };
const _hoisted_3 = { class: "mv-cfg__icon-badge" };
const _hoisted_4 = { class: "mv-cfg__inner" };
const _hoisted_5 = {
  class: "mv-cfg__tabs",
  role: "tablist"
};
const _hoisted_6 = ["aria-selected"];
const _hoisted_7 = ["aria-selected"];
const _hoisted_8 = ["aria-selected"];
const _hoisted_9 = {
  key: 0,
  class: "mv-cfg__panel"
};
const _hoisted_10 = { class: "mv-cfg__section" };
const _hoisted_11 = { class: "mv-switch-grid" };
const _hoisted_12 = { class: "mv-cfg__test-bar" };
const _hoisted_13 = { class: "mv-cfg__section mv-cfg__section--divided" };
const _hoisted_14 = { class: "mv-switch-grid mt-2" };
const _hoisted_15 = { class: "mv-cfg__section mv-cfg__section--divided" };
const _hoisted_16 = { class: "mv-cfg__section-head" };
const _hoisted_17 = { class: "d-flex flex-wrap ga-2" };
const _hoisted_18 = {
  key: 1,
  class: "mv-cfg__panel"
};
const _hoisted_19 = { class: "mv-cfg__section" };
const _hoisted_20 = { class: "mv-switch-grid mt-2" };
const _hoisted_21 = { class: "mv-cfg__section mv-cfg__section--divided" };
const _hoisted_22 = { class: "mv-switch-grid mt-2" };
const _hoisted_23 = {
  key: 0,
  class: "mv-switch-grid mt-2"
};
const _hoisted_24 = { class: "mv-cfg__section mv-cfg__section--divided" };
const _hoisted_25 = { class: "mv-switch-grid mt-2" };
const _hoisted_26 = {
  key: 2,
  class: "mv-cfg__panel"
};
const _hoisted_27 = { class: "mv-cfg__section" };
const _hoisted_28 = { class: "mv-switch-grid mt-2" };
const _hoisted_29 = { class: "mv-cfg__footer" };
const {onMounted,reactive,ref,watch} = await importShared('vue');
const _sfc_main = /* @__PURE__ */ _defineComponent({
  __name: "Config",
  props: {
    initialConfig: { type: Object, default: () => ({}) },
    api: { type: Object, default: () => ({}) },
    pluginId: { type: String, default: "MediaVaultBridge" },
    embedded: { type: Boolean, default: false },
    drives: { type: Array, default: () => [] }
  },
  emits: ["save", "close", "switch", "layout"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    onMounted(() => {
      if (!props.embedded) {
        emit("layout", { maxWidth: "64rem" });
      }
    });
    function defaultConfig() {
      return {
        enabled: false,
        mv_url: "http://192.168.2.110:7811",
        mv_api_key: "",
        timeout: 20,
        notify: true,
        default_storage: "115-default",
        path_mappings: [
          {
            mp_prefix: "/media/link",
            mv_cloud_prefix: "/media",
            mv_strm_prefix: "/media/strm",
            storage: "115-default",
            enabled: true
          }
        ],
        upload_retry: {
          enabled: true,
          cron: "*/15 * * * *",
          max_retries: 3,
          cooldown_minutes: 15,
          force_retry: false,
          clear_attempts_before_retry: true,
          attempts_dir: "/opt/config/offline115-attempts",
          skip_keywords_regex: "源文件不存在|no such file|not found|风控|空间不足|capacity|quota|permission denied",
          pause_on_cloud_guard: true,
          notify_on_retry: true,
          notify_on_manual_required: true
        },
        history_bridge: {
          enabled: true,
          query_mv_fallback: true
        },
        share_transfer: {
          enabled: true,
          listen_user_message: true,
          default_target_path: "",
          trigger_strm_after: false
        },
        offline_download: {
          enabled: true,
          listen_user_message: true,
          default_storage: "",
          default_target_path: "",
          delete_after_upload: false,
          watch_completion: true,
          watch_external_tasks: false,
          notify_on_complete: true,
          trigger_strm_after: false,
          trigger_scrape_after: false,
          trigger_neo_transfer: false,
          neo_transfer_engine: "auto",
          neo_transfer_storage: "u115",
          neo_transfer_target_path: "",
          neo_transfer_type: "move",
          neo_transfer_scrape: false,
          neo_transfer_type_folder: true,
          neo_transfer_category_folder: true,
          neo_transfer_cleanup_empty_dir: true,
          neo_transfer_strm_after: true
        }
      };
    }
    function mergeInitial(raw) {
      const base = defaultConfig();
      if (!raw || typeof raw !== "object") return base;
      return {
        ...base,
        ...raw,
        path_mappings: Array.isArray(raw.path_mappings) ? raw.path_mappings.map((m) => ({
          mp_prefix: String(m?.mp_prefix || ""),
          mv_cloud_prefix: String(m?.mv_cloud_prefix || ""),
          mv_strm_prefix: String(m?.mv_strm_prefix || ""),
          storage: String(m?.storage || "115-default"),
          enabled: m?.enabled !== false
        })) : base.path_mappings,
        upload_retry: { ...base.upload_retry, ...raw.upload_retry || {} },
        history_bridge: { ...base.history_bridge, ...raw.history_bridge || {} },
        share_transfer: { ...base.share_transfer, ...raw.share_transfer || {} },
        offline_download: { ...base.offline_download, ...raw.offline_download || {} }
      };
    }
    const form = ref(mergeInitial(props.initialConfig));
    const activeTab = ref("base");
    const showInboxAdv = ref(false);
    const showRetryAdv = ref(false);
    const testing = ref(false);
    const importingMappings = ref(false);
    const testResult = reactive({ ok: null, msg: "" });
    const importMsg = reactive({ ok: null, msg: "" });
    const picker = reactive({
      open: false,
      mode: "cloud",
      path: "/",
      storage: "115-default",
      title: "",
      onPicked: null
    });
    function openPicker(mode, initialPath, storage, title, onPicked) {
      picker.mode = mode;
      picker.path = initialPath || "/";
      picker.storage = storage || form.value.default_storage || "115-default";
      picker.title = title;
      picker.onPicked = onPicked;
      picker.open = true;
    }
    function handlePicked(payload) {
      picker.onPicked?.(payload);
    }
    watch(
      () => props.initialConfig,
      (next) => {
        form.value = mergeInitial(next);
      },
      { deep: true }
    );
    function addMapping() {
      form.value.path_mappings.push({
        mp_prefix: "",
        mv_cloud_prefix: "",
        mv_strm_prefix: "",
        storage: form.value.default_storage || "115-default",
        enabled: true
      });
    }
    function removeMapping(idx) {
      form.value.path_mappings.splice(idx, 1);
    }
    async function importMappingsFromMv() {
      if (!props.api?.get) return;
      importingMappings.value = true;
      importMsg.ok = null;
      importMsg.msg = "";
      try {
        const res = await props.api.get(`plugin/${props.pluginId}/monitor/import-mappings`);
        if (res?.success && Array.isArray(res.data)) {
          const existingKeys = new Set(
            form.value.path_mappings.map((m) => `${m.mp_prefix}|${m.mv_cloud_prefix}|${m.mv_strm_prefix}`)
          );
          let added = 0;
          for (const item of res.data) {
            const key = `${item.mp_prefix || ""}|${item.mv_cloud_prefix || ""}|${item.mv_strm_prefix || ""}`;
            if (!existingKeys.has(key)) {
              existingKeys.add(key);
              form.value.path_mappings.push({
                mp_prefix: String(item.mp_prefix || ""),
                mv_cloud_prefix: String(item.mv_cloud_prefix || ""),
                mv_strm_prefix: String(item.mv_strm_prefix || ""),
                storage: String(item.storage || form.value.default_storage || "115-default"),
                enabled: true
              });
              added += 1;
            }
          }
          importMsg.ok = true;
          importMsg.msg = added > 0 ? `已导入 ${added} 条 Muvyo 规则` : "当前规则已与 Muvyo 同步";
        } else {
          importMsg.ok = false;
          importMsg.msg = res?.message || "导入失败，请先保存有效连接信息";
        }
      } catch (err) {
        importMsg.ok = false;
        importMsg.msg = err?.message || "导入映射规则异常";
      } finally {
        importingMappings.value = false;
      }
    }
    async function testConnection() {
      if (!props.api?.post) return;
      testing.value = true;
      testResult.ok = null;
      testResult.msg = "";
      try {
        const res = await props.api.post(`plugin/${props.pluginId}/test`, {
          mv_url: form.value.mv_url,
          mv_api_key: form.value.mv_api_key,
          timeout: form.value.timeout
        });
        testResult.ok = Boolean(res?.success);
        testResult.msg = res?.message || (testResult.ok ? "连接成功" : "连接失败");
      } catch (err) {
        testResult.ok = false;
        testResult.msg = err?.message || "连接测试失败";
      } finally {
        testing.value = false;
      }
    }
    function submit() {
      emit("save", JSON.parse(JSON.stringify(form.value)));
    }
    return (_ctx, _cache) => {
      const _component_VIcon = _resolveComponent("VIcon");
      const _component_VBtn = _resolveComponent("VBtn");
      const _component_VSwitch = _resolveComponent("VSwitch");
      const _component_VTextField = _resolveComponent("VTextField");
      const _component_VCol = _resolveComponent("VCol");
      const _component_VRow = _resolveComponent("VRow");
      const _component_VSelect = _resolveComponent("VSelect");
      const _component_VTextarea = _resolveComponent("VTextarea");
      return _openBlock(), _createElementBlock("div", {
        class: _normalizeClass(["mv-cfg", { "mv-cfg--standalone": !__props.embedded }])
      }, [
        !__props.embedded ? (_openBlock(), _createElementBlock("div", _hoisted_1, [
          _createElementVNode("div", _hoisted_2, [
            _createElementVNode("span", _hoisted_3, [
              _createVNode(_component_VIcon, {
                icon: "mdi-cog-outline",
                size: "16"
              })
            ]),
            _cache[53] || (_cache[53] = _createElementVNode("span", { class: "font-weight-semibold" }, "Muvyo 联动管家配置", -1))
          ]),
          _createVNode(_component_VBtn, {
            icon: "mdi-close",
            size: "small",
            variant: "text",
            onClick: _cache[0] || (_cache[0] = ($event) => emit("close"))
          })
        ])) : _createCommentVNode("", true),
        _createElementVNode("div", _hoisted_4, [
          _createElementVNode("div", _hoisted_5, [
            _createElementVNode("button", {
              type: "button",
              role: "tab",
              "aria-selected": activeTab.value === "base",
              class: _normalizeClass(["mv-cfg__tab", { "is-active": activeTab.value === "base" }]),
              onClick: _cache[1] || (_cache[1] = ($event) => activeTab.value = "base")
            }, [
              _createVNode(_component_VIcon, {
                icon: "mdi-server",
                size: "15"
              }),
              _cache[54] || (_cache[54] = _createTextVNode(" 连接与路径 ", -1))
            ], 10, _hoisted_6),
            _createElementVNode("button", {
              type: "button",
              role: "tab",
              "aria-selected": activeTab.value === "inbox",
              class: _normalizeClass(["mv-cfg__tab", { "is-active": activeTab.value === "inbox" }]),
              onClick: _cache[2] || (_cache[2] = ($event) => activeTab.value = "inbox")
            }, [
              _createVNode(_component_VIcon, {
                icon: "mdi-cloud-download-outline",
                size: "15"
              }),
              _cache[55] || (_cache[55] = _createTextVNode(" 离线与转存 ", -1))
            ], 10, _hoisted_7),
            _createElementVNode("button", {
              type: "button",
              role: "tab",
              "aria-selected": activeTab.value === "retry",
              class: _normalizeClass(["mv-cfg__tab", { "is-active": activeTab.value === "retry" }]),
              onClick: _cache[3] || (_cache[3] = ($event) => activeTab.value = "retry")
            }, [
              _createVNode(_component_VIcon, {
                icon: "mdi-shield-check-outline",
                size: "15"
              }),
              _cache[56] || (_cache[56] = _createTextVNode(" 上传与风控 ", -1))
            ], 10, _hoisted_8)
          ]),
          activeTab.value === "base" ? (_openBlock(), _createElementBlock("div", _hoisted_9, [
            _createElementVNode("div", _hoisted_10, [
              _createElementVNode("div", _hoisted_11, [
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.enabled,
                  "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => form.value.enabled = $event),
                  label: "启用插件",
                  color: "primary",
                  "hide-details": "",
                  density: "compact"
                }, null, 8, ["modelValue"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.notify,
                  "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => form.value.notify = $event),
                  label: "消息通知",
                  color: "primary",
                  "hide-details": "",
                  density: "compact"
                }, null, 8, ["modelValue"])
              ]),
              _createVNode(_component_VRow, {
                dense: "",
                class: "mt-3"
              }, {
                default: _withCtx(() => [
                  _createVNode(_component_VCol, {
                    cols: "12",
                    md: "6"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VTextField, {
                        modelValue: form.value.mv_url,
                        "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => form.value.mv_url = $event),
                        label: "服务地址",
                        placeholder: "http://192.168.2.110:7811",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, null, 8, ["modelValue"])
                    ]),
                    _: 1
                  }),
                  _createVNode(_component_VCol, {
                    cols: "12",
                    md: "6"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VTextField, {
                        modelValue: form.value.mv_api_key,
                        "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => form.value.mv_api_key = $event),
                        label: "API Key",
                        type: "password",
                        placeholder: "Muvyo 系统设置的 X-API-Key",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, null, 8, ["modelValue"])
                    ]),
                    _: 1
                  }),
                  _createVNode(_component_VCol, {
                    cols: "8",
                    md: "8"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VTextField, {
                        modelValue: form.value.default_storage,
                        "onUpdate:modelValue": _cache[8] || (_cache[8] = ($event) => form.value.default_storage = $event),
                        label: "默认存储",
                        placeholder: "115-default",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, null, 8, ["modelValue"])
                    ]),
                    _: 1
                  }),
                  _createVNode(_component_VCol, {
                    cols: "4",
                    md: "4"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VTextField, {
                        modelValue: form.value.timeout,
                        "onUpdate:modelValue": _cache[9] || (_cache[9] = ($event) => form.value.timeout = $event),
                        modelModifiers: { number: true },
                        label: "超时(秒)",
                        type: "number",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, null, 8, ["modelValue"])
                    ]),
                    _: 1
                  })
                ]),
                _: 1
              }),
              _createElementVNode("div", _hoisted_12, [
                _createVNode(_component_VBtn, {
                  size: "small",
                  variant: "tonal",
                  color: "primary",
                  "prepend-icon": "mdi-shield-check",
                  loading: testing.value,
                  onClick: testConnection
                }, {
                  default: _withCtx(() => [..._cache[57] || (_cache[57] = [
                    _createTextVNode(" 测试连接 ", -1)
                  ])]),
                  _: 1
                }, 8, ["loading"]),
                testResult.msg ? (_openBlock(), _createElementBlock("span", {
                  key: 0,
                  class: _normalizeClass(["mv-cfg__test-msg", testResult.ok ? "text-success" : "text-error"])
                }, _toDisplayString(testResult.msg), 3)) : _createCommentVNode("", true)
              ])
            ]),
            _createElementVNode("div", _hoisted_13, [
              _cache[58] || (_cache[58] = _createElementVNode("div", { class: "mv-cfg__section-title" }, "整理历史路径", -1)),
              _createElementVNode("div", _hoisted_14, [
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.history_bridge.enabled,
                  "onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => form.value.history_bridge.enabled = $event),
                  label: "展示 STRM / 云盘路径",
                  color: "primary",
                  "hide-details": "",
                  density: "compact"
                }, null, 8, ["modelValue"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.history_bridge.query_mv_fallback,
                  "onUpdate:modelValue": _cache[11] || (_cache[11] = ($event) => form.value.history_bridge.query_mv_fallback = $event),
                  label: "未命中时查索引兜底",
                  color: "primary",
                  "hide-details": "",
                  density: "compact",
                  disabled: !form.value.history_bridge.enabled
                }, null, 8, ["modelValue", "disabled"])
              ])
            ]),
            _createElementVNode("div", _hoisted_15, [
              _createElementVNode("div", _hoisted_16, [
                _cache[61] || (_cache[61] = _createElementVNode("div", { class: "mv-cfg__section-title" }, "路径映射", -1)),
                _createElementVNode("div", _hoisted_17, [
                  _createVNode(_component_VBtn, {
                    size: "small",
                    variant: "tonal",
                    "prepend-icon": "mdi-import",
                    loading: importingMappings.value,
                    onClick: importMappingsFromMv
                  }, {
                    default: _withCtx(() => [..._cache[59] || (_cache[59] = [
                      _createTextVNode(" 导入规则 ", -1)
                    ])]),
                    _: 1
                  }, 8, ["loading"]),
                  _createVNode(_component_VBtn, {
                    size: "small",
                    variant: "tonal",
                    color: "primary",
                    "prepend-icon": "mdi-plus",
                    onClick: addMapping
                  }, {
                    default: _withCtx(() => [..._cache[60] || (_cache[60] = [
                      _createTextVNode(" 新增 ", -1)
                    ])]),
                    _: 1
                  })
                ])
              ]),
              importMsg.msg ? (_openBlock(), _createElementBlock("div", {
                key: 0,
                class: _normalizeClass(["text-caption mb-2", importMsg.ok ? "text-success" : "text-error"])
              }, _toDisplayString(importMsg.msg), 3)) : _createCommentVNode("", true),
              (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(form.value.path_mappings, (item, idx) => {
                return _openBlock(), _createElementBlock("div", {
                  key: idx,
                  class: "mv-cfg__map-row"
                }, [
                  _createVNode(_component_VRow, {
                    dense: "",
                    align: "center"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VCol, {
                        cols: "12",
                        md: "3"
                      }, {
                        default: _withCtx(() => [
                          _createVNode(_component_VTextField, {
                            modelValue: item.mp_prefix,
                            "onUpdate:modelValue": ($event) => item.mp_prefix = $event,
                            label: "MP 前缀",
                            placeholder: "/media/link",
                            variant: "outlined",
                            density: "compact",
                            "hide-details": ""
                          }, null, 8, ["modelValue", "onUpdate:modelValue"])
                        ]),
                        _: 2
                      }, 1024),
                      _createVNode(_component_VCol, {
                        cols: "12",
                        md: "3"
                      }, {
                        default: _withCtx(() => [
                          _createVNode(_component_VTextField, {
                            modelValue: item.mv_cloud_prefix,
                            "onUpdate:modelValue": ($event) => item.mv_cloud_prefix = $event,
                            label: "云盘前缀",
                            placeholder: "/media",
                            variant: "outlined",
                            density: "compact",
                            "hide-details": ""
                          }, {
                            "append-inner": _withCtx(() => [
                              _createVNode(_component_VBtn, {
                                icon: "mdi-cloud-outline",
                                size: "x-small",
                                variant: "text",
                                title: "选择云盘目录",
                                onClick: _withModifiers(($event) => openPicker("cloud", item.mv_cloud_prefix || "/", item.storage, "选择云盘前缀", (res) => {
                                  item.mv_cloud_prefix = res.path;
                                  if (res.storage) item.storage = res.storage;
                                }), ["stop"])
                              }, null, 8, ["onClick"])
                            ]),
                            _: 2
                          }, 1032, ["modelValue", "onUpdate:modelValue"])
                        ]),
                        _: 2
                      }, 1024),
                      _createVNode(_component_VCol, {
                        cols: "12",
                        md: "3"
                      }, {
                        default: _withCtx(() => [
                          _createVNode(_component_VTextField, {
                            modelValue: item.mv_strm_prefix,
                            "onUpdate:modelValue": ($event) => item.mv_strm_prefix = $event,
                            label: "STRM 前缀",
                            placeholder: "/media/strm",
                            variant: "outlined",
                            density: "compact",
                            "hide-details": ""
                          }, {
                            "append-inner": _withCtx(() => [
                              _createVNode(_component_VBtn, {
                                icon: "mdi-folder-outline",
                                size: "x-small",
                                variant: "text",
                                title: "选择本地目录",
                                onClick: _withModifiers(($event) => openPicker("local", item.mv_strm_prefix || "/", item.storage, "选择 STRM 目录前缀", (res) => {
                                  item.mv_strm_prefix = res.path;
                                }), ["stop"])
                              }, null, 8, ["onClick"])
                            ]),
                            _: 2
                          }, 1032, ["modelValue", "onUpdate:modelValue"])
                        ]),
                        _: 2
                      }, 1024),
                      _createVNode(_component_VCol, {
                        cols: "8",
                        md: "2"
                      }, {
                        default: _withCtx(() => [
                          _createVNode(_component_VTextField, {
                            modelValue: item.storage,
                            "onUpdate:modelValue": ($event) => item.storage = $event,
                            label: "存储",
                            placeholder: "115-default",
                            variant: "outlined",
                            density: "compact",
                            "hide-details": ""
                          }, null, 8, ["modelValue", "onUpdate:modelValue"])
                        ]),
                        _: 2
                      }, 1024),
                      _createVNode(_component_VCol, {
                        cols: "4",
                        md: "1",
                        class: "d-flex justify-end"
                      }, {
                        default: _withCtx(() => [
                          _createVNode(_component_VBtn, {
                            icon: "mdi-delete-outline",
                            size: "small",
                            variant: "text",
                            color: "error",
                            onClick: ($event) => removeMapping(idx)
                          }, null, 8, ["onClick"])
                        ]),
                        _: 2
                      }, 1024)
                    ]),
                    _: 2
                  }, 1024)
                ]);
              }), 128))
            ])
          ])) : activeTab.value === "inbox" ? (_openBlock(), _createElementBlock("div", _hoisted_18, [
            _createElementVNode("div", _hoisted_19, [
              _cache[62] || (_cache[62] = _createElementVNode("div", { class: "mv-cfg__section-title" }, "115 离线下载", -1)),
              _createElementVNode("div", _hoisted_20, [
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.offline_download.enabled,
                  "onUpdate:modelValue": _cache[12] || (_cache[12] = ($event) => form.value.offline_download.enabled = $event),
                  label: "启用离线联动",
                  color: "primary",
                  "hide-details": "",
                  density: "compact"
                }, null, 8, ["modelValue"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.offline_download.listen_user_message,
                  "onUpdate:modelValue": _cache[13] || (_cache[13] = ($event) => form.value.offline_download.listen_user_message = $event),
                  label: "消息自动离线",
                  color: "primary",
                  "hide-details": "",
                  density: "compact",
                  disabled: !form.value.offline_download.enabled
                }, null, 8, ["modelValue", "disabled"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.offline_download.watch_completion,
                  "onUpdate:modelValue": _cache[14] || (_cache[14] = ($event) => form.value.offline_download.watch_completion = $event),
                  label: "追踪任务完成",
                  color: "primary",
                  "hide-details": "",
                  density: "compact",
                  disabled: !form.value.offline_download.enabled
                }, null, 8, ["modelValue", "disabled"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.offline_download.watch_external_tasks,
                  "onUpdate:modelValue": _cache[15] || (_cache[15] = ($event) => form.value.offline_download.watch_external_tasks = $event),
                  label: "监听外部任务",
                  color: "primary",
                  "hide-details": "",
                  density: "compact",
                  disabled: !form.value.offline_download.enabled || !form.value.offline_download.watch_completion
                }, null, 8, ["modelValue", "disabled"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.offline_download.notify_on_complete,
                  "onUpdate:modelValue": _cache[16] || (_cache[16] = ($event) => form.value.offline_download.notify_on_complete = $event),
                  label: "完成 / 失败通知",
                  color: "primary",
                  "hide-details": "",
                  density: "compact",
                  disabled: !form.value.offline_download.enabled || !form.value.offline_download.watch_completion
                }, null, 8, ["modelValue", "disabled"])
              ]),
              _createVNode(_component_VRow, {
                dense: "",
                class: "mt-3"
              }, {
                default: _withCtx(() => [
                  _createVNode(_component_VCol, {
                    cols: "12",
                    md: "8"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VTextField, {
                        modelValue: form.value.offline_download.default_target_path,
                        "onUpdate:modelValue": _cache[18] || (_cache[18] = ($event) => form.value.offline_download.default_target_path = $event),
                        label: "离线目录",
                        placeholder: "/BT",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, {
                        "append-inner": _withCtx(() => [
                          _createVNode(_component_VBtn, {
                            icon: "mdi-cloud-outline",
                            size: "x-small",
                            variant: "text",
                            title: "选择云盘目录",
                            onClick: _cache[17] || (_cache[17] = _withModifiers(($event) => openPicker(
                              "cloud",
                              form.value.offline_download.default_target_path || "/",
                              form.value.offline_download.default_storage || form.value.default_storage,
                              "选择默认离线保存目录",
                              (res) => {
                                form.value.offline_download.default_target_path = res.path;
                              }
                            ), ["stop"]))
                          })
                        ]),
                        _: 1
                      }, 8, ["modelValue"])
                    ]),
                    _: 1
                  }),
                  _createVNode(_component_VCol, {
                    cols: "12",
                    md: "4"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VTextField, {
                        modelValue: form.value.offline_download.default_storage,
                        "onUpdate:modelValue": _cache[19] || (_cache[19] = ($event) => form.value.offline_download.default_storage = $event),
                        label: "离线存储",
                        placeholder: "默认跟随全局",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, null, 8, ["modelValue"])
                    ]),
                    _: 1
                  })
                ]),
                _: 1
              })
            ]),
            _createElementVNode("div", _hoisted_21, [
              _cache[64] || (_cache[64] = _createElementVNode("div", { class: "mv-cfg__section-title" }, "自动识别整理", -1)),
              _createElementVNode("div", _hoisted_22, [
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.offline_download.trigger_neo_transfer,
                  "onUpdate:modelValue": _cache[20] || (_cache[20] = ($event) => form.value.offline_download.trigger_neo_transfer = $event),
                  label: "完成后 NEO 整理",
                  color: "primary",
                  "hide-details": "",
                  density: "compact",
                  disabled: !form.value.offline_download.enabled || !form.value.offline_download.watch_completion
                }, null, 8, ["modelValue", "disabled"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.offline_download.neo_transfer_strm_after,
                  "onUpdate:modelValue": _cache[21] || (_cache[21] = ($event) => form.value.offline_download.neo_transfer_strm_after = $event),
                  label: "入库后生成 STRM",
                  color: "primary",
                  "hide-details": "",
                  density: "compact",
                  disabled: !form.value.offline_download.trigger_neo_transfer
                }, null, 8, ["modelValue", "disabled"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.offline_download.neo_transfer_cleanup_empty_dir,
                  "onUpdate:modelValue": _cache[22] || (_cache[22] = ($event) => form.value.offline_download.neo_transfer_cleanup_empty_dir = $event),
                  label: "清理空任务目录",
                  color: "primary",
                  "hide-details": "",
                  density: "compact",
                  disabled: !form.value.offline_download.trigger_neo_transfer || form.value.offline_download.neo_transfer_type !== "move"
                }, null, 8, ["modelValue", "disabled"])
              ]),
              _createVNode(_component_VRow, {
                dense: "",
                class: "mt-3"
              }, {
                default: _withCtx(() => [
                  _createVNode(_component_VCol, {
                    cols: "12",
                    md: "5"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VTextField, {
                        modelValue: form.value.offline_download.neo_transfer_target_path,
                        "onUpdate:modelValue": _cache[24] || (_cache[24] = ($event) => form.value.offline_download.neo_transfer_target_path = $event),
                        label: "目标库目录",
                        placeholder: "/media（留空按 MP 自动分类）",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, {
                        "append-inner": _withCtx(() => [
                          _createVNode(_component_VBtn, {
                            icon: "mdi-cloud-outline",
                            size: "x-small",
                            variant: "text",
                            title: "选择云盘目标目录",
                            onClick: _cache[23] || (_cache[23] = _withModifiers(($event) => openPicker(
                              "cloud",
                              form.value.offline_download.neo_transfer_target_path || "/",
                              form.value.offline_download.default_storage || form.value.default_storage,
                              "选择整理目标目录",
                              (res) => {
                                form.value.offline_download.neo_transfer_target_path = res.path;
                              }
                            ), ["stop"]))
                          })
                        ]),
                        _: 1
                      }, 8, ["modelValue"])
                    ]),
                    _: 1
                  }),
                  _createVNode(_component_VCol, {
                    cols: "7",
                    md: "4"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VSelect, {
                        modelValue: form.value.offline_download.neo_transfer_engine,
                        "onUpdate:modelValue": _cache[25] || (_cache[25] = ($event) => form.value.offline_download.neo_transfer_engine = $event),
                        label: "执行通道",
                        items: [
                          { title: "自动（Muvyo 代理）", value: "auto" },
                          { title: "仅 Muvyo 代理", value: "mv_cloud" },
                          { title: "NEO 原生 115", value: "neo_storage" }
                        ],
                        "item-title": "title",
                        "item-value": "value",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, null, 8, ["modelValue"])
                    ]),
                    _: 1
                  }),
                  _createVNode(_component_VCol, {
                    cols: "5",
                    md: "3"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VSelect, {
                        modelValue: form.value.offline_download.neo_transfer_type,
                        "onUpdate:modelValue": _cache[26] || (_cache[26] = ($event) => form.value.offline_download.neo_transfer_type = $event),
                        label: "整理方式",
                        items: [
                          { title: "云端移动", value: "move" },
                          { title: "云端复制", value: "copy" }
                        ],
                        "item-title": "title",
                        "item-value": "value",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, null, 8, ["modelValue"])
                    ]),
                    _: 1
                  })
                ]),
                _: 1
              }),
              _createElementVNode("button", {
                type: "button",
                class: "mv-cfg__adv-toggle mt-3",
                onClick: _cache[27] || (_cache[27] = ($event) => showInboxAdv.value = !showInboxAdv.value)
              }, [
                _createVNode(_component_VIcon, {
                  icon: showInboxAdv.value ? "mdi-chevron-down" : "mdi-chevron-right",
                  size: "15"
                }, null, 8, ["icon"]),
                _cache[63] || (_cache[63] = _createElementVNode("span", null, "高级整理选项", -1))
              ]),
              showInboxAdv.value ? (_openBlock(), _createElementBlock("div", _hoisted_23, [
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.offline_download.neo_transfer_type_folder,
                  "onUpdate:modelValue": _cache[28] || (_cache[28] = ($event) => form.value.offline_download.neo_transfer_type_folder = $event),
                  label: "兜底按类型分目录",
                  color: "primary",
                  "hide-details": "",
                  density: "compact",
                  disabled: !form.value.offline_download.trigger_neo_transfer
                }, null, 8, ["modelValue", "disabled"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.offline_download.neo_transfer_category_folder,
                  "onUpdate:modelValue": _cache[29] || (_cache[29] = ($event) => form.value.offline_download.neo_transfer_category_folder = $event),
                  label: "兜底按二级分类",
                  color: "primary",
                  "hide-details": "",
                  density: "compact",
                  disabled: !form.value.offline_download.trigger_neo_transfer
                }, null, 8, ["modelValue", "disabled"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.offline_download.neo_transfer_scrape,
                  "onUpdate:modelValue": _cache[30] || (_cache[30] = ($event) => form.value.offline_download.neo_transfer_scrape = $event),
                  label: "中转刮削（仅原生）",
                  color: "warning",
                  "hide-details": "",
                  density: "compact",
                  disabled: !form.value.offline_download.trigger_neo_transfer || form.value.offline_download.neo_transfer_engine !== "neo_storage"
                }, null, 8, ["modelValue", "disabled"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.offline_download.trigger_strm_after,
                  "onUpdate:modelValue": _cache[31] || (_cache[31] = ($event) => form.value.offline_download.trigger_strm_after = $event),
                  label: "直出 STRM（未整理时）",
                  color: "primary",
                  "hide-details": "",
                  density: "compact",
                  disabled: !form.value.offline_download.enabled || !form.value.offline_download.watch_completion || form.value.offline_download.trigger_neo_transfer
                }, null, 8, ["modelValue", "disabled"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.offline_download.trigger_scrape_after,
                  "onUpdate:modelValue": _cache[32] || (_cache[32] = ($event) => form.value.offline_download.trigger_scrape_after = $event),
                  label: "直出刮削（未整理时）",
                  color: "primary",
                  "hide-details": "",
                  density: "compact",
                  disabled: !form.value.offline_download.enabled || !form.value.offline_download.watch_completion || form.value.offline_download.trigger_neo_transfer
                }, null, 8, ["modelValue", "disabled"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.offline_download.delete_after_upload,
                  "onUpdate:modelValue": _cache[33] || (_cache[33] = ($event) => form.value.offline_download.delete_after_upload = $event),
                  label: "BT 上传后删本地",
                  color: "warning",
                  "hide-details": "",
                  density: "compact",
                  disabled: !form.value.offline_download.enabled
                }, null, 8, ["modelValue", "disabled"])
              ])) : _createCommentVNode("", true)
            ]),
            _createElementVNode("div", _hoisted_24, [
              _cache[65] || (_cache[65] = _createElementVNode("div", { class: "mv-cfg__section-title" }, "115 分享转存", -1)),
              _createElementVNode("div", _hoisted_25, [
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.share_transfer.enabled,
                  "onUpdate:modelValue": _cache[34] || (_cache[34] = ($event) => form.value.share_transfer.enabled = $event),
                  label: "启用分享转存",
                  color: "primary",
                  "hide-details": "",
                  density: "compact"
                }, null, 8, ["modelValue"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.share_transfer.listen_user_message,
                  "onUpdate:modelValue": _cache[35] || (_cache[35] = ($event) => form.value.share_transfer.listen_user_message = $event),
                  label: "消息自动转存",
                  color: "primary",
                  "hide-details": "",
                  density: "compact",
                  disabled: !form.value.share_transfer.enabled
                }, null, 8, ["modelValue", "disabled"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.share_transfer.trigger_strm_after,
                  "onUpdate:modelValue": _cache[36] || (_cache[36] = ($event) => form.value.share_transfer.trigger_strm_after = $event),
                  label: "转存后出 STRM",
                  color: "primary",
                  "hide-details": "",
                  density: "compact",
                  disabled: !form.value.share_transfer.enabled
                }, null, 8, ["modelValue", "disabled"])
              ]),
              _createVNode(_component_VRow, {
                dense: "",
                class: "mt-3"
              }, {
                default: _withCtx(() => [
                  _createVNode(_component_VCol, {
                    cols: "12",
                    md: "8"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VTextField, {
                        modelValue: form.value.share_transfer.default_target_path,
                        "onUpdate:modelValue": _cache[38] || (_cache[38] = ($event) => form.value.share_transfer.default_target_path = $event),
                        label: "默认转存目录",
                        placeholder: "/Share",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, {
                        "append-inner": _withCtx(() => [
                          _createVNode(_component_VBtn, {
                            icon: "mdi-cloud-outline",
                            size: "x-small",
                            variant: "text",
                            title: "选择云盘目录",
                            onClick: _cache[37] || (_cache[37] = _withModifiers(($event) => openPicker(
                              "cloud",
                              form.value.share_transfer.default_target_path || "/",
                              form.value.default_storage,
                              "选择默认转存目录",
                              (res) => {
                                form.value.share_transfer.default_target_path = res.path;
                              }
                            ), ["stop"]))
                          })
                        ]),
                        _: 1
                      }, 8, ["modelValue"])
                    ]),
                    _: 1
                  })
                ]),
                _: 1
              })
            ])
          ])) : (_openBlock(), _createElementBlock("div", _hoisted_26, [
            _createElementVNode("div", _hoisted_27, [
              _cache[67] || (_cache[67] = _createElementVNode("div", { class: "mv-cfg__section-title" }, "上传重试与护盾", -1)),
              _createElementVNode("div", _hoisted_28, [
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.upload_retry.enabled,
                  "onUpdate:modelValue": _cache[39] || (_cache[39] = ($event) => form.value.upload_retry.enabled = $event),
                  label: "定时巡检重试",
                  color: "primary",
                  "hide-details": "",
                  density: "compact"
                }, null, 8, ["modelValue"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.upload_retry.pause_on_cloud_guard,
                  "onUpdate:modelValue": _cache[40] || (_cache[40] = ($event) => form.value.upload_retry.pause_on_cloud_guard = $event),
                  label: "风控熔断暂停",
                  color: "primary",
                  "hide-details": "",
                  density: "compact"
                }, null, 8, ["modelValue"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.upload_retry.clear_attempts_before_retry,
                  "onUpdate:modelValue": _cache[41] || (_cache[41] = ($event) => form.value.upload_retry.clear_attempts_before_retry = $event),
                  label: "自动清尝试锁",
                  color: "primary",
                  "hide-details": "",
                  density: "compact"
                }, null, 8, ["modelValue"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.upload_retry.notify_on_retry,
                  "onUpdate:modelValue": _cache[42] || (_cache[42] = ($event) => form.value.upload_retry.notify_on_retry = $event),
                  label: "重试成功通知",
                  color: "primary",
                  "hide-details": "",
                  density: "compact"
                }, null, 8, ["modelValue"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.upload_retry.notify_on_manual_required,
                  "onUpdate:modelValue": _cache[43] || (_cache[43] = ($event) => form.value.upload_retry.notify_on_manual_required = $event),
                  label: "人工核对告警",
                  color: "primary",
                  "hide-details": "",
                  density: "compact"
                }, null, 8, ["modelValue"]),
                _createVNode(_component_VSwitch, {
                  modelValue: form.value.upload_retry.force_retry,
                  "onUpdate:modelValue": _cache[44] || (_cache[44] = ($event) => form.value.upload_retry.force_retry = $event),
                  label: "常规强制重传",
                  color: "warning",
                  "hide-details": "",
                  density: "compact"
                }, null, 8, ["modelValue"])
              ]),
              _createVNode(_component_VRow, {
                dense: "",
                class: "mt-3"
              }, {
                default: _withCtx(() => [
                  _createVNode(_component_VCol, {
                    cols: "12",
                    md: "4"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VTextField, {
                        modelValue: form.value.upload_retry.cron,
                        "onUpdate:modelValue": _cache[45] || (_cache[45] = ($event) => form.value.upload_retry.cron = $event),
                        label: "巡检 Cron",
                        placeholder: "*/15 * * * *",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, null, 8, ["modelValue"])
                    ]),
                    _: 1
                  }),
                  _createVNode(_component_VCol, {
                    cols: "6",
                    md: "4"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VTextField, {
                        modelValue: form.value.upload_retry.max_retries,
                        "onUpdate:modelValue": _cache[46] || (_cache[46] = ($event) => form.value.upload_retry.max_retries = $event),
                        modelModifiers: { number: true },
                        label: "最大重试次数",
                        type: "number",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, null, 8, ["modelValue"])
                    ]),
                    _: 1
                  }),
                  _createVNode(_component_VCol, {
                    cols: "6",
                    md: "4"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VTextField, {
                        modelValue: form.value.upload_retry.cooldown_minutes,
                        "onUpdate:modelValue": _cache[47] || (_cache[47] = ($event) => form.value.upload_retry.cooldown_minutes = $event),
                        modelModifiers: { number: true },
                        label: "冷却间隔(分)",
                        type: "number",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, null, 8, ["modelValue"])
                    ]),
                    _: 1
                  })
                ]),
                _: 1
              }),
              _createElementVNode("button", {
                type: "button",
                class: "mv-cfg__adv-toggle mt-3",
                onClick: _cache[48] || (_cache[48] = ($event) => showRetryAdv.value = !showRetryAdv.value)
              }, [
                _createVNode(_component_VIcon, {
                  icon: showRetryAdv.value ? "mdi-chevron-down" : "mdi-chevron-right",
                  size: "15"
                }, null, 8, ["icon"]),
                _cache[66] || (_cache[66] = _createElementVNode("span", null, "高级重试规则", -1))
              ]),
              showRetryAdv.value ? (_openBlock(), _createBlock(_component_VRow, {
                key: 0,
                dense: "",
                class: "mt-2"
              }, {
                default: _withCtx(() => [
                  _createVNode(_component_VCol, { cols: "12" }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VTextField, {
                        modelValue: form.value.upload_retry.attempts_dir,
                        "onUpdate:modelValue": _cache[49] || (_cache[49] = ($event) => form.value.upload_retry.attempts_dir = $event),
                        label: "尝试锁目录",
                        placeholder: "/opt/config/offline115-attempts",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, null, 8, ["modelValue"])
                    ]),
                    _: 1
                  }),
                  _createVNode(_component_VCol, {
                    cols: "12",
                    class: "mt-2"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_VTextarea, {
                        modelValue: form.value.upload_retry.skip_keywords_regex,
                        "onUpdate:modelValue": _cache[50] || (_cache[50] = ($event) => form.value.upload_retry.skip_keywords_regex = $event),
                        label: "跳过重试正则",
                        placeholder: "风控|空间不足|capacity|quota",
                        rows: "2",
                        variant: "outlined",
                        density: "compact",
                        "hide-details": ""
                      }, null, 8, ["modelValue"])
                    ]),
                    _: 1
                  })
                ]),
                _: 1
              })) : _createCommentVNode("", true)
            ])
          ])),
          _createElementVNode("div", _hoisted_29, [
            !__props.embedded ? (_openBlock(), _createBlock(_component_VBtn, {
              key: 0,
              size: "small",
              variant: "text",
              onClick: _cache[51] || (_cache[51] = ($event) => emit("close"))
            }, {
              default: _withCtx(() => [..._cache[68] || (_cache[68] = [
                _createTextVNode("取消", -1)
              ])]),
              _: 1
            })) : _createCommentVNode("", true),
            _createVNode(_component_VBtn, {
              size: "small",
              color: "primary",
              variant: "flat",
              "prepend-icon": "mdi-check",
              class: "px-4",
              onClick: submit
            }, {
              default: _withCtx(() => [..._cache[69] || (_cache[69] = [
                _createTextVNode(" 保存配置 ", -1)
              ])]),
              _: 1
            })
          ])
        ]),
        _createVNode(MvDirPickerDialog, {
          modelValue: picker.open,
          "onUpdate:modelValue": _cache[52] || (_cache[52] = ($event) => picker.open = $event),
          api: props.api,
          "plugin-id": props.pluginId,
          mode: picker.mode,
          "initial-path": picker.path,
          "initial-storage": picker.storage,
          drives: props.drives,
          title: picker.title,
          onSelect: handlePicked
        }, null, 8, ["modelValue", "api", "plugin-id", "mode", "initial-path", "initial-storage", "drives", "title"])
      ], 2);
    };
  }
});

const Config = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-01f95169"]]);

export { MvDirPickerDialog as M, _export_sfc as _, Config as default };
