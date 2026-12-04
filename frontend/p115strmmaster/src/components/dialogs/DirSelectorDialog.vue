<template>
  <v-dialog v-model="dirDialog.show" max-width="720">
    <v-card class="p115-dialog-card">
      <!-- 弹窗顶栏 -->
      <div class="p115-dialog-head">
        <div class="p115-dialog-head__left">
          <span class="p115-icon-badge p115-icon-badge--sm">
            <v-icon :icon="dirDialog.isLocal ? 'mdi-folder-outline' : 'mdi-cloud-outline'" size="16" />
          </span>
          <span class="p115-dialog-head__title">
            {{ dirDialog.isLocal ? '选择本地目录' : '选择 115 网盘路径' }}
          </span>
        </div>
        <v-btn icon size="x-small" variant="text" aria-label="关闭" @click="$emit('close')">
          <v-icon size="18">mdi-close</v-icon>
        </v-btn>
      </div>

      <!-- 路径工具栏（返回上级 + 面包屑 + 手动输入切换 + 刷新） -->
      <div class="p115-dir-toolbar">
        <v-btn
          icon
          size="x-small"
          variant="text"
          :disabled="isRootPath || dirDialog.loading"
          title="返回上级目录"
          aria-label="返回上级目录"
          @click="$emit('navigate-up')"
        >
          <v-icon size="18">mdi-arrow-up</v-icon>
        </v-btn>

        <nav class="p115-dir-breadcrumbs" aria-label="目录面包屑">
          <template v-for="(crumb, idx) in breadcrumbs" :key="`${crumb.path}-${idx}`">
            <span v-if="idx > 0" class="p115-dir-sep" aria-hidden="true">/</span>
            <button
              type="button"
              class="p115-dir-crumb"
              :class="{ 'is-current': idx === breadcrumbs.length - 1 }"
              :disabled="idx === breadcrumbs.length - 1 || dirDialog.loading"
              @click="navigateToCrumb(crumb, idx)"
            >
              {{ crumb.label }}
            </button>
          </template>
        </nav>

        <v-btn
          icon
          size="x-small"
          :variant="manualEditing ? 'tonal' : 'text'"
          :color="manualEditing ? 'primary' : undefined"
          title="手动输入路径"
          aria-label="手动输入路径"
          @click="manualEditing = !manualEditing"
        >
          <v-icon size="16">{{ manualEditing ? 'mdi-close' : 'mdi-pencil-outline' }}</v-icon>
        </v-btn>

        <v-btn
          icon
          size="x-small"
          variant="text"
          :loading="dirDialog.loading"
          title="刷新目录"
          aria-label="刷新目录"
          @click="$emit('load-dir')"
        >
          <v-icon size="17">mdi-refresh</v-icon>
        </v-btn>
      </div>

      <!-- 可展开的手动输入路径栏 -->
      <div v-if="manualEditing" class="p115-dir-manual-bar">
        <v-text-field
          v-model="dirDialog.currentPath"
          placeholder="输入目录路径后按回车跳转"
          variant="outlined"
          density="compact"
          hide-details
          autofocus
          @keyup.enter="$emit('load-dir')"
        >
          <template v-slot:append-inner>
            <v-btn
              icon
              size="x-small"
              variant="text"
              color="primary"
              title="跳转到该路径"
              aria-label="跳转到该路径"
              @click="$emit('load-dir')"
            >
              <v-icon size="16">mdi-arrow-right</v-icon>
            </v-btn>
          </template>
        </v-text-field>
      </div>

      <!-- 目录内容区 -->
      <div class="p115-dialog-body">
        <div
          v-if="disableRoot && isRootPath && !dirDialog.isLocal"
          class="p115-callout p115-callout--warning mb-3"
        >
          <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
            <v-icon icon="mdi-alert-circle-outline" size="15" />
          </span>
          <div class="p115-min-w-0">
            <div class="p115-callout__desc mt-0">
              115 离线下载不支持选择根目录，请选择或进入一个子目录。
            </div>
          </div>
        </div>

        <div v-if="dirDialog.error" class="p115-callout p115-callout--error mb-3">
          <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--error">
            <v-icon icon="mdi-alert-circle-outline" size="15" />
          </span>
          <div class="p115-min-w-0">
            <div class="p115-callout__desc mt-0 text-break">{{ dirDialog.error }}</div>
          </div>
        </div>

        <div class="p115-surface-soft p115-dir-list-wrap">
          <div v-if="dirDialog.loading" class="p115-dir-state">
            <v-progress-circular indeterminate color="primary" size="28" width="3" class="mb-2" />
            <span class="text-caption text-medium-emphasis">正在加载目录...</span>
          </div>

          <div v-else-if="!dirDialog.items.length" class="p115-dir-state">
            <v-icon icon="mdi-folder-open-outline" size="32" class="mb-2 text-medium-emphasis" />
            <span class="text-caption text-medium-emphasis">该目录为空或访问受限</span>
          </div>

          <template v-else>
            <button
              v-for="(item, index) in dirDialog.items"
              :key="item.path || index"
              type="button"
              class="p115-dir-row"
              :disabled="!item.is_dir"
              @click="$emit('select-dir', item)"
            >
              <span class="p115-dir-row__lead">
                <v-icon
                  :icon="item.is_dir ? 'mdi-folder-outline' : 'mdi-file-outline'"
                  size="18"
                  :color="item.is_dir ? 'primary' : undefined"
                />
                <span class="p115-dir-row__name" :title="item.name">{{ item.name }}</span>
              </span>
              <v-icon
                v-if="item.is_dir"
                icon="mdi-chevron-right"
                size="16"
                class="p115-dir-row__chevron"
              />
            </button>
          </template>
        </div>
      </div>

      <!-- 底部栏：左侧等宽当前路径 + 右侧操作按钮 -->
      <div class="p115-dialog-foot p115-dir-foot">
        <span class="p115-mono p115-dir-foot__path" :title="dirDialog.currentPath || '/'">
          {{ dirDialog.currentPath || '/' }}
        </span>
        <div class="d-flex align-center gap-2 flex-shrink-0">
          <v-btn variant="text" size="small" @click="$emit('close')">
            取消
          </v-btn>
          <v-btn
            color="primary"
            variant="flat"
            size="small"
            :disabled="!dirDialog.currentPath || dirDialog.loading || (disableRoot && isRootPath && !dirDialog.isLocal)"
            @click="$emit('confirm')"
          >
            选择当前目录
          </v-btn>
        </div>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup>
import '../../styles/neo-theme.css';
import { ref, computed, watch } from 'vue';

const props = defineProps({
  dirDialog: { type: Object, required: true },
  disableRoot: { type: Boolean, default: false },
});

const emit = defineEmits(['load-dir', 'navigate-up', 'select-dir', 'confirm', 'close']);

const manualEditing = ref(false);

watch(
  () => props.dirDialog.show,
  (isOpen) => {
    if (!isOpen) {
      manualEditing.value = false;
    }
  },
);

const isRootPath = computed(() => {
  const raw = String(props.dirDialog.currentPath || '').trim();
  return !raw || raw === '/' || /^[a-zA-Z]:[\\/]?$/.test(raw);
});

const breadcrumbs = computed(() => {
  const raw = String(props.dirDialog.currentPath || '/').trim() || '/';
  const normalized = raw.replace(/\\/g, '/');
  const winMatch = normalized.match(/^([a-zA-Z]:)(?:\/(.*))?$/);
  if (winMatch) {
    const drive = winMatch[1];
    const rest = (winMatch[2] || '').split('/').filter(Boolean);
    const crumbs = [{ label: `${drive}/`, path: `${drive}/` }];
    rest.forEach((seg, idx) => {
      crumbs.push({
        label: seg,
        path: `${drive}/${rest.slice(0, idx + 1).join('/')}`,
      });
    });
    return crumbs;
  }

  const parts = normalized.split('/').filter(Boolean);
  const rootLabel = props.dirDialog.isLocal ? '根目录' : '我的网盘';
  const crumbs = [{ label: rootLabel, path: '/' }];
  parts.forEach((seg, idx) => {
    crumbs.push({
      label: seg,
      path: `/${parts.slice(0, idx + 1).join('/')}`,
    });
  });
  return crumbs;
});

const navigateToCrumb = (crumb, idx) => {
  if (idx === breadcrumbs.value.length - 1 || props.dirDialog.loading) return;
  props.dirDialog.currentPath = crumb.path;
  emit('load-dir');
};
</script>

<style scoped>
.p115-dir-manual-bar {
  padding: 10px 16px;
  border-bottom: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
  background: transparent;
}

.p115-dir-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 180px;
  padding: 24px 16px;
  text-align: center;
}

.p115-dir-row__chevron {
  flex-shrink: 0;
  opacity: 0.42;
}

.p115-dir-foot {
  justify-content: space-between;
  flex-wrap: nowrap;
  gap: 12px;
}

.p115-dir-foot__path {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 0.78rem;
  color: rgba(var(--v-theme-on-surface), 0.58);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  word-break: normal;
}

@media (max-width: 600px) {
  .p115-dir-foot {
    flex-wrap: wrap;
  }

  .p115-dir-foot__path {
    flex-basis: 100%;
  }
}
</style>
