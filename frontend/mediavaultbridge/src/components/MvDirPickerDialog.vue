<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { BrowseDirItem, DriveInstance } from '../types'

const props = defineProps<{
  modelValue: boolean
  api: Record<string, any>
  pluginId: string
  mode: 'cloud' | 'local'
  initialPath?: string
  initialStorage?: string
  drives?: DriveInstance[]
  title?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'select', payload: { path: string; storage?: string }): void
}>()

const currentPath = ref('/')
const currentStorage = ref('115-default')
const items = ref<BrowseDirItem[]>([])
const loading = ref(false)
const error = ref('')
const manualEdit = ref(false)
const manualInput = ref('/')

const dialogTitle = computed(() => {
  if (props.title) return props.title
  return props.mode === 'local' ? '选择 MediaVault 本地目录' : '选择 115 网盘路径'
})

const rootLabel = computed(() => (props.mode === 'local' ? '根目录' : '我的网盘'))

const breadcrumbs = computed(() => {
  const clean = normalizePath(currentPath.value)
  const segs = clean.split('/').filter(Boolean)
  const list: Array<{ label: string; path: string; isCurrent: boolean }> = [
    { label: rootLabel.value, path: '/', isCurrent: segs.length === 0 },
  ]
  let acc = ''
  segs.forEach((seg, idx) => {
    acc += `/${seg}`
    list.push({
      label: seg,
      path: acc,
      isCurrent: idx === segs.length - 1,
    })
  })
  return list
})

const canGoUp = computed(() => normalizePath(currentPath.value) !== '/')

const driveOptions = computed(() => {
  const list = Array.isArray(props.drives) ? props.drives : []
  if (list.length > 0) {
    return list.map(d => ({ title: `${d.name || d.slug} (${d.slug})`, value: d.slug }))
  }
  return [{ title: currentStorage.value || '115-default', value: currentStorage.value || '115-default' }]
})

function normalizePath(raw?: string): string {
  const s = String(raw || '').trim().replace(/\\/g, '/')
  if (!s || s === '/') return '/'
  const noDup = s.replace(/\/+/g, '/')
  const prefixed = noDup.startsWith('/') ? noDup : `/${noDup}`
  return prefixed.length > 1 ? prefixed.replace(/\/+$/, '') : prefixed
}

async function loadDir(targetPath?: string) {
  if (!props.api?.get) return
  const nextPath = normalizePath(targetPath ?? currentPath.value)
  currentPath.value = nextPath
  manualInput.value = nextPath
  loading.value = true
  error.value = ''
  try {
    const query = new URLSearchParams({
      mode: props.mode,
      path: nextPath,
    })
    if (props.mode === 'cloud' && currentStorage.value) {
      query.set('storage', currentStorage.value)
    }
    const res: any = await props.api.get(`plugin/${props.pluginId}/browse?${query.toString()}`)
    if (res?.success && res.data) {
      currentPath.value = normalizePath(res.data.current_path || nextPath)
      manualInput.value = currentPath.value
      items.value = Array.isArray(res.data.items) ? res.data.items : []
    } else {
      items.value = []
      error.value = res?.message || '浏览目录失败'
    }
  } catch (err: any) {
    items.value = []
    error.value = err?.message || '浏览目录请求异常'
  } finally {
    loading.value = false
  }
}

function goUp() {
  if (!canGoUp.value) return
  const segs = normalizePath(currentPath.value).split('/').filter(Boolean)
  segs.pop()
  loadDir(segs.length ? `/${segs.join('/')}` : '/')
}

function enterDir(item: BrowseDirItem) {
  if (!item.is_dir || !item.path) return
  loadDir(item.path)
}

function submitManualPath() {
  manualEdit.value = false
  loadDir(manualInput.value)
}

function handleStorageChange(slug: string) {
  currentStorage.value = slug || '115-default'
  loadDir('/')
}

function confirmSelect() {
  emit('select', {
    path: normalizePath(currentPath.value),
    storage: props.mode === 'cloud' ? currentStorage.value : undefined,
  })
  emit('update:modelValue', false)
}

function close() {
  emit('update:modelValue', false)
}

watch(
  () => props.modelValue,
  open => {
    if (open) {
      manualEdit.value = false
      currentStorage.value = props.initialStorage || '115-default'
      currentPath.value = normalizePath(props.initialPath || '/')
      loadDir(currentPath.value)
    }
  },
)
</script>

<template>
  <VDialog :model-value="modelValue" max-width="640" @update:model-value="emit('update:modelValue', $event)">
    <VCard class="mv-dialog mv-picker-card">
      <div class="mv-dialog__header">
        <div class="d-flex align-center ga-2 min-w-0">
          <span class="mv-picker-badge">
            <VIcon :icon="mode === 'local' ? 'mdi-folder-outline' : 'mdi-cloud-outline'" size="16" />
          </span>
          <span class="mv-picker-title text-truncate">{{ dialogTitle }}</span>
        </div>
        <VBtn icon="mdi-close" size="small" variant="text" @click="close" />
      </div>

      <div class="mv-picker-toolbar">
        <VBtn
          icon="mdi-arrow-up"
          size="x-small"
          variant="tonal"
          :disabled="!canGoUp || loading"
          title="返回上级目录"
          @click="goUp"
        />

        <div v-if="!manualEdit" class="mv-picker-crumbs">
          <template v-for="(crumb, idx) in breadcrumbs" :key="crumb.path">
            <VIcon v-if="idx > 0" icon="mdi-chevron-right" size="14" class="mv-picker-sep" />
            <button
              type="button"
              class="mv-picker-crumb"
              :class="{ 'is-current': crumb.isCurrent }"
              :disabled="crumb.isCurrent || loading"
              @click="loadDir(crumb.path)"
            >
              {{ crumb.label }}
            </button>
          </template>
        </div>

        <VTextField
          v-else
          v-model="manualInput"
          density="compact"
          variant="outlined"
          hide-details
          placeholder="输入目录路径后回车"
          class="flex-grow-1"
          @keyup.enter="submitManualPath"
        />

        <VSelect
          v-if="mode === 'cloud' && driveOptions.length > 1"
          :model-value="currentStorage"
          :items="driveOptions"
          item-title="title"
          item-value="value"
          density="compact"
          variant="outlined"
          hide-details
          style="max-width: 150px"
          @update:model-value="handleStorageChange"
        />

        <VBtn
          :icon="manualEdit ? 'mdi-check' : 'mdi-pencil'"
          size="x-small"
          variant="text"
          :title="manualEdit ? '跳转到输入路径' : '手动输入路径'"
          @click="manualEdit ? submitManualPath() : (manualEdit = true)"
        />
        <VBtn
          icon="mdi-refresh"
          size="x-small"
          variant="text"
          :loading="loading"
          title="刷新当前目录"
          @click="loadDir(currentPath)"
        />
      </div>

      <div class="mv-picker-body">
        <VAlert v-if="error" type="error" variant="tonal" density="compact" class="mb-2">
          {{ error }}
        </VAlert>

        <div v-if="loading" class="mv-picker-loading">
          <VProgressCircular indeterminate size="26" width="2" color="primary" />
          <span class="text-caption text-medium-emphasis">正在加载目录列表...</span>
        </div>

        <div v-else-if="!items.length" class="mv-picker-empty">
          <VIcon icon="mdi-folder-open-outline" size="26" />
          <span class="text-caption">当前目录下暂无子文件夹</span>
        </div>

        <div v-else class="mv-picker-list">
          <button
            v-for="item in items"
            :key="item.path"
            type="button"
            class="mv-picker-row"
            @click="enterDir(item)"
          >
            <span class="mv-picker-row__lead">
              <VIcon icon="mdi-folder-outline" size="18" class="mv-picker-row__icon" />
              <span class="mv-picker-row__name">{{ item.name }}</span>
            </span>
            <VIcon icon="mdi-chevron-right" size="16" class="mv-picker-row__arrow" />
          </button>
        </div>
      </div>

      <div class="mv-picker-foot">
        <code class="mv-picker-current" :title="currentPath">{{ currentPath }}</code>
        <div class="d-flex align-center ga-2 flex-shrink-0">
          <VBtn size="small" variant="text" @click="close">取消</VBtn>
          <VBtn size="small" color="primary" variant="flat" :disabled="loading" @click="confirmSelect">
            选择当前目录
          </VBtn>
        </div>
      </div>
    </VCard>
  </VDialog>
</template>

<style scoped>
.mv-picker-card {
  border-radius: var(--app-overlay-radius, 14px) !important;
  border: 1px solid var(--mp-border-card, rgba(var(--v-theme-on-surface), 0.08));
  background: rgb(var(--v-theme-surface));
  overflow: hidden;
}

.mv-dialog__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 50px;
  padding: 0 14px 0 18px;
  border-bottom: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
}

.mv-picker-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 7px;
  background: rgba(var(--v-theme-primary), 0.11);
  color: rgb(var(--v-theme-primary));
  flex-shrink: 0;
}

.mv-picker-title {
  font-size: 14px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
}

.mv-picker-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  background: var(--mp-item-bg, rgba(var(--v-theme-on-surface), 0.025));
  border-bottom: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.07));
}

.mv-picker-crumbs {
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  min-width: 0;
  gap: 2px;
  overflow-x: auto;
  scrollbar-width: none;
}

.mv-picker-crumbs::-webkit-scrollbar {
  display: none;
}

.mv-picker-sep {
  flex-shrink: 0;
  opacity: 0.4;
}

.mv-picker-crumb {
  flex-shrink: 0;
  padding: 3px 6px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: rgba(var(--v-theme-on-surface), 0.64);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.mv-picker-crumb:hover:not(:disabled) {
  background: var(--mp-item-active-bg, rgba(var(--v-theme-on-surface), 0.06));
  color: rgb(var(--v-theme-on-surface));
}

.mv-picker-crumb.is-current {
  color: rgb(var(--v-theme-on-surface));
  font-weight: 600;
  cursor: default;
}

.mv-picker-body {
  padding: 10px 12px;
  min-height: 260px;
  max-height: 360px;
  overflow-y: auto;
}

.mv-picker-loading,
.mv-picker-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 230px;
  color: rgba(var(--v-theme-on-surface), 0.56);
}

.mv-picker-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 4px;
  border-radius: 10px;
  background: var(--mp-item-bg, rgba(var(--v-theme-on-surface), 0.025));
  border: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.07));
}

.mv-picker-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding: 9px 11px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: rgb(var(--v-theme-on-surface));
  font-size: 13.5px;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.14s ease;
}

.mv-picker-row:hover {
  background: var(--mp-item-active-bg, rgba(var(--v-theme-on-surface), 0.06));
}

.mv-picker-row__lead {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1 1 auto;
}

.mv-picker-row__icon {
  color: rgba(var(--v-theme-on-surface), 0.78);
  flex-shrink: 0;
}

.mv-picker-row__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mv-picker-row__arrow {
  color: rgba(var(--v-theme-on-surface), 0.36);
  flex-shrink: 0;
}

.mv-picker-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 16px calc(10px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
}

.mv-picker-current {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  color: rgba(var(--v-theme-on-surface), 0.62);
}

.min-w-0 {
  min-width: 0;
}
</style>
