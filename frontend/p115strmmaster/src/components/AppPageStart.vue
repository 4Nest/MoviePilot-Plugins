<template>
  <v-container fluid class="p115-root pa-2 pa-sm-4">
    <!-- 顶部极简页头 + Neo 分段胶囊导航 -->
    <header class="p115-page-header">
      <div class="p115-page-header__lead">
        <span class="p115-icon-badge p115-icon-badge--lg">
          <v-icon icon="mdi-cloud-braces" size="20" />
        </span>
        <h1 class="p115-page-header__title text-truncate">115 STRM 全能助手</h1>
      </div>

      <div class="p115-page-header__nav">
        <div class="p115-segmented" role="tablist" aria-label="115 STRM 全能助手视图切换">
          <button
            type="button"
            role="tab"
            class="p115-segmented__btn"
            :class="{ 'is-active': activeTab === 'console' }"
            :aria-selected="activeTab === 'console'"
            @click="activeTab = 'console'"
          >
            <v-icon icon="mdi-view-dashboard-outline" size="16" />
            <span>控制台</span>
          </button>
          <button
            type="button"
            role="tab"
            class="p115-segmented__btn"
            :class="{ 'is-active': activeTab === 'migrate' }"
            :aria-selected="activeTab === 'migrate'"
            @click="activeTab = 'migrate'"
          >
            <v-icon icon="mdi-swap-horizontal" size="16" />
            <span>STRM 重定向</span>
          </button>
          <button
            type="button"
            role="tab"
            class="p115-segmented__btn"
            :class="{ 'is-active': activeTab === 'config' }"
            :aria-selected="activeTab === 'config'"
            @click="activeTab = 'config'"
          >
            <v-icon icon="mdi-cog-outline" size="16" />
            <span>配置</span>
          </button>
        </div>
      </div>
    </header>

    <!-- Tab 内容区 -->
    <v-window v-model="activeTab" :touch="false" class="p115-app-window">
      <v-window-item value="console">
        <Page ref="pageRef" :api="api" :embedded="true" @switch="activeTab = 'config'" />
      </v-window-item>

      <v-window-item value="migrate">
        <MigratePanel :api="api" :plugin-id="effectivePluginId" />
      </v-window-item>

      <v-window-item value="config">
        <Config :api="api" :embedded="true" @switch="activeTab = 'console'" @save="handleSaveConfig" />
      </v-window-item>
    </v-window>

    <!-- 无宿主 Toast 时的兜底提示条 -->
    <v-snackbar v-model="snackbar.show" :color="snackbar.color" :timeout="3200" location="bottom right">
      {{ snackbar.text }}
    </v-snackbar>
  </v-container>
</template>

<script setup>
import '../styles/neo-theme.css';
import { ref, reactive, computed, inject } from 'vue';
import { P115_STRM_HELPER_PLUGIN_ID } from '../utils/pluginId.js';
import Page from './Page.vue';
import Config from './Config.vue';
import MigratePanel from './MigratePanel.vue';

const props = defineProps({
  api: {
    type: [Object, Function],
    required: true,
  },
  pluginId: {
    type: String,
    default: P115_STRM_HELPER_PLUGIN_ID,
  },
  navKey: {
    type: String,
    default: 'start',
  },
});

const effectivePluginId = computed(() => props.pluginId || P115_STRM_HELPER_PLUGIN_ID);

const hostToast = inject('moviepilot:toast', null);

const activeTab = ref('console');
const pageRef = ref(null);
const savingConfig = ref(false);

const snackbar = reactive({
  show: false,
  text: '',
  color: 'success',
});

const showNotice = (text, color = 'success') => {
  if (hostToast && typeof hostToast[color] === 'function') {
    hostToast[color](text);
    return;
  }
  snackbar.text = text;
  snackbar.color = color;
  snackbar.show = true;
};

/**
 * 全页内嵌配置保存处理：
 * 优先调用 MoviePilot 宿主 PUT plugin/{id}，不可用时回退插件 POST plugin/{id}/save_config
 */
const handleSaveConfig = async (newConfig) => {
  if (savingConfig.value) return;
  savingConfig.value = true;
  try {
    const pid = effectivePluginId.value;
    let saved = false;
    let errMsg = '';

    if (typeof props.api?.put === 'function') {
      const res = await props.api.put(`plugin/${pid}`, newConfig);
      if (res && (res.success === true || res.code === 0)) {
        saved = true;
      } else {
        errMsg = res?.message || res?.msg || '保存配置失败';
      }
    } else {
      const res = await props.api.post(`plugin/${pid}/save_config`, newConfig);
      if (res && (res.code === 0 || res.success === true)) {
        saved = true;
      } else {
        errMsg = res?.msg || res?.message || '保存配置失败';
      }
    }

    if (saved) {
      showNotice('115 STRM 全能助手配置已保存', 'success');
      activeTab.value = 'console';
      if (pageRef.value && typeof pageRef.value.refreshStatus === 'function') {
        await pageRef.value.refreshStatus();
      }
    } else {
      showNotice(errMsg || '保存配置失败', 'error');
    }
  } catch (err) {
    console.error('保存插件配置失败:', err);
    showNotice(`保存配置失败: ${err.message || err}`, 'error');
  } finally {
    savingConfig.value = false;
  }
};
</script>

<style scoped>
.p115-app-window {
  width: 100%;
  min-width: 0;
  overflow: visible;
}
</style>
