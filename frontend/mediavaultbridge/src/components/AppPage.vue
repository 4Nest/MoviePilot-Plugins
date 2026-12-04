<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import Config from './Config.vue'
import MvDirPickerDialog from './MvDirPickerDialog.vue'
import {
  type AuditIssueItem,
  type BridgeLogItem,
  type CleanupInvalidItem,
  type CloudGuardOverview,
  type DriveInstance,
  type FailedUploadEvent,
  type HostToast,
  type MonitorQueueItem,
  type PlayHealthItem,
  type QuickPathPair,
  formatBytes,
  formatNumber,
} from '../types'

type ActiveTab = 'overview' | 'queue_failed' | 'strm_health' | 'share' | 'logs'

const props = defineProps({
  api: { type: Object, default: () => ({}) },
  pluginId: { type: String, default: 'MediaVaultBridge' },
  navKey: { type: String, default: 'main' },
})
const emit = defineEmits(['action', 'switch', 'close'])
const hostToast = inject<HostToast | null>('moviepilot:toast', null)

const activeTab = ref<ActiveTab>('overview')
const loading = ref(false)
const actionBusy = ref('')
const overview = ref<Record<string, any>>({})
const config = ref<Record<string, any>>({})

// 实时队列与失败重试
const queueItems = ref<MonitorQueueItem[]>([])
const queueCounts = reactive({ queued: 0, processing: 0 })
const failedEvents = ref<FailedUploadEvent[]>([])
const clearQueueConfirm = ref(false)

// STRM 体检与清理闭环
const cleanupStatus = ref<Record<string, any>>({})
const playHealthItems = ref<PlayHealthItem[]>([])
const auditIssues = ref<AuditIssueItem[]>([])
const selectedCleanupIds = ref<string[]>([])
const selectedPlayHealthKeys = ref<string[]>([])
const cleanupConfirmDialog = ref(false)

// Emby 失败明细弹窗
const embyFailureDialog = reactive({
  open: false,
  kind: 'mediainfo' as 'mediainfo' | 'thumbnail',
  loading: false,
  items: [] as any[],
})

// 分享转存与日志
const shareRecords = ref<any[]>([])
const logs = ref<BridgeLogItem[]>([])
const logKeyword = ref('')
const logCategory = ref('all')
const settingsDialog = ref(false)

// 可视化目录选择器
const dirPicker = reactive<{
  open: boolean
  mode: 'cloud' | 'local'
  path: string
  storage: string
  title: string
  onPicked: ((payload: { path: string; storage?: string }) => void) | null
}>({
  open: false,
  mode: 'cloud',
  path: '/',
  storage: '115-default',
  title: '',
  onPicked: null,
})

function openDirPicker(
  mode: 'cloud' | 'local',
  path: string,
  storage: string,
  title: string,
  onPicked: (payload: { path: string; storage?: string }) => void,
) {
  dirPicker.mode = mode
  dirPicker.path = path || '/'
  dirPicker.storage = storage || config.value?.default_storage || '115-default'
  dirPicker.title = title
  dirPicker.onPicked = onPicked
  dirPicker.open = true
}

function handleDirPicked(payload: { path: string; storage?: string }) {
  dirPicker.onPicked?.(payload)
}

const shareForm = reactive({
  share_url: '',
  receive_code: '',
  target_path: '',
  parsing: false,
  receiving: false,
  parsed: null as Record<string, any> | null,
})

const quickForm = reactive({
  source_dir: '',
  target_dir: '',
  storage: '115-default',
})
const selectedPairId = ref('')
const savePairDialog = ref(false)
const newPairName = ref('')
const savingPair = ref(false)

const snackbar = reactive({ show: false, text: '', color: 'success' })

function notify(text: string, color: 'success' | 'error' | 'warning' | 'info' = 'success') {
  if (hostToast && typeof hostToast[color] === 'function') {
    hostToast[color]?.(text)
    return
  }
  snackbar.text = text
  snackbar.color = color
  snackbar.show = true
}

// ── 派生计算属性 ───────────────────────────────────────────────────────────────

const isConfigured = computed(() => overview.value?.configured !== false)
const isConnected = computed(() => Boolean(overview.value?.connected))
const todayUpload = computed(() => overview.value?.today_upload || {})
const monitorStatus = computed(() => overview.value?.monitor_status || {})
const strmStats = computed(() => overview.value?.strm_stats || {})
const strmGenStatus = computed(() => overview.value?.strm_gen_status || {})
const orphanStatus = computed(() => overview.value?.orphan_status || {})
const drives = computed<DriveInstance[]>(() => (Array.isArray(overview.value?.drives) ? overview.value.drives : []))
const primaryDrive = computed<DriveInstance | null>(() => drives.value.find(d => d.is_default) || drives.value[0] || null)
const drivesSummary = computed(() => overview.value?.drives_summary || {})
const cloudGuard = computed<CloudGuardOverview>(() => overview.value?.cloud_guard || {})
const guardRisk = computed(() => cloudGuard.value?.risk || { at_risk: false, paused_drives: 0, risk_drives: 0, reasons: [] })
const primaryGuardDrive = computed(() => (cloudGuard.value?.drives || [])[0] || null)

const driveUsagePercent = computed(() => {
  const fromSummary = Number(drivesSummary.value?.usage_percent)
  if (Number.isFinite(fromSummary) && fromSummary > 0) return Math.min(100, Math.round(fromSummary * 10) / 10)
  const fromGuard = Number(primaryGuardDrive.value?.used_percent)
  if (Number.isFinite(fromGuard) && fromGuard > 0) return Math.min(100, Math.round(fromGuard * 10) / 10)
  const used = Number(primaryDrive.value?.space_used_bytes || 0)
  const total = Number(primaryDrive.value?.space_total_bytes || 0)
  return total > 0 ? Math.min(100, Math.round((used / total) * 1000) / 10) : 0
})

const activeUploads = computed<any[]>(() =>
  Array.isArray(monitorStatus.value?.active_uploads) ? monitorStatus.value.active_uploads : [],
)

const queueBadgeCount = computed(() => {
  const q = Number(monitorStatus.value?.queued ?? queueCounts.queued ?? 0)
  const p = Number(monitorStatus.value?.processing ?? queueCounts.processing ?? 0)
  return q + p + failedEvents.value.length
})

const invalidCleanupItems = computed<CleanupInvalidItem[]>(() => {
  const raw = cleanupStatus.value?.invalid_items
  return Array.isArray(raw) ? raw : []
})

const strmHealthBadgeCount = computed(() => {
  const ph = Number(overview.value?.play_health_summary?.total ?? playHealthItems.value.length ?? 0)
  const inv = Number(
    cleanupStatus.value?.invalid_count
      ?? overview.value?.cleanup_scan_status?.invalid_count
      ?? invalidCleanupItems.value.length
      ?? 0,
  )
  const audit = Number(overview.value?.audit_unresolved_count ?? auditIssues.value.length ?? 0)
  return ph + inv + audit
})

const runningJobs = computed(() => {
  const jobs: Array<{ key: string; title: string; detail: string; progress: number | null }> = []
  if (strmGenStatus.value?.running) {
    const p = Number(strmGenStatus.value.progress || 0)
    jobs.push({
      key: 'strm_gen',
      title: 'STRM 生成进行中',
      detail: `已处理 ${formatNumber(strmGenStatus.value.processed)} / ${formatNumber(strmGenStatus.value.total || strmGenStatus.value.total_files)} · 新增 ${formatNumber(strmGenStatus.value.created ?? strmGenStatus.value.strm_created)}`,
      progress: p > 0 ? Math.min(100, p) : null,
    })
  }
  const cl = cleanupStatus.value?.running ? cleanupStatus.value : overview.value?.cleanup_scan_status
  if (cl?.running) {
    const p = Number(cl.progress || 0)
    jobs.push({
      key: 'cleanup_scan',
      title: '失效 STRM 清理扫描中',
      detail: `已扫描 ${formatNumber(cl.scanned ?? cl.total_scanned)} / ${formatNumber(cl.total)} · 发现失效 ${formatNumber(cl.invalid_count ?? cl.invalid)}`,
      progress: p > 0 ? Math.min(100, p) : null,
    })
  }
  if (orphanStatus.value?.running) {
    const p = Number(orphanStatus.value.progress || 0)
    jobs.push({
      key: 'orphan_scan',
      title: '网盘孤立索引扫描中',
      detail: orphanStatus.value.message || orphanStatus.value.stage || '正在比对索引...',
      progress: p > 0 ? Math.min(100, p) : null,
    })
  }
  const emby = overview.value?.emby || {}
  if (emby.mediainfo_job?.running) {
    jobs.push({
      key: 'emby_mi',
      title: 'Emby MediaInfo 提取中',
      detail: emby.mediainfo_job.message || `已处理 ${emby.mediainfo_job.processed ?? 0} / ${emby.mediainfo_job.total ?? 0}`,
      progress: emby.mediainfo_job.total ? Math.round(((emby.mediainfo_job.processed || 0) / emby.mediainfo_job.total) * 100) : null,
    })
  }
  if (emby.thumbnail_job?.running) {
    jobs.push({
      key: 'emby_thumb',
      title: 'Emby 缩略图生成中',
      detail: emby.thumbnail_job.message || `已处理 ${emby.thumbnail_job.processed ?? 0} / ${emby.thumbnail_job.total ?? 0}`,
      progress: emby.thumbnail_job.total ? Math.round(((emby.thumbnail_job.processed || 0) / emby.thumbnail_job.total) * 100) : null,
    })
  }
  if (emby.intro_skip_job?.running || emby.intro_skip_job?.active) {
    jobs.push({
      key: 'emby_intro',
      title: 'Emby 片头片尾检测中',
      detail: emby.intro_skip_job.message || emby.intro_skip_job.current || '检测任务运行中',
      progress: null,
    })
  }
  return jobs
})

const savedPathPairs = computed<QuickPathPair[]>(() => {
  const list = config.value?.quick_path_pairs
  return Array.isArray(list) ? list : []
})

const allPathPairs = computed<QuickPathPair[]>(() => {
  const result: QuickPathPair[] = []
  const seen = new Set<string>()
  for (const item of savedPathPairs.value) {
    const key = `${item.source_dir}|${item.target_dir}`
    if (!seen.has(key)) {
      seen.add(key)
      result.push({ ...item, auto: false })
    }
  }
  const suggested = Array.isArray(overview.value?.suggested_path_pairs)
    ? (overview.value.suggested_path_pairs as QuickPathPair[])
    : []
  for (const item of suggested) {
    const key = `${item.source_dir}|${item.target_dir}`
    if (!seen.has(key)) {
      seen.add(key)
      result.push({ ...item, auto: true })
    }
  }
  return result
})

const retryableEvents = computed(() =>
  failedEvents.value.filter(ev => ev.retry_category === 'retryable' || ev.retry_category === 'clear_lock_retry'),
)
const manualConfirmEvents = computed(() =>
  failedEvents.value.filter(ev => ev.retry_category === 'manual_confirm'),
)

const filteredLogs = computed(() => {
  const kw = logKeyword.value.trim().toLowerCase()
  return logs.value.filter(item => {
    if (logCategory.value !== 'all' && item.category !== logCategory.value) return false
    if (!kw) return true
    return (
      String(item.summary || '').toLowerCase().includes(kw) ||
      String(item.detail || '').toLowerCase().includes(kw) ||
      String(item.category || '').toLowerCase().includes(kw)
    )
  })
})

// ── 实时运行态自动轮询（仅在有运行中任务时激活，空闲零开销） ────────────────────
let pollTimer: ReturnType<typeof setInterval> | null = null

function syncPolling() {
  const needPoll = runningJobs.value.length > 0 || activeUploads.value.length > 0
  if (needPoll && !pollTimer) {
    pollTimer = setInterval(async () => {
      await loadOverview(true)
      if (activeTab.value === 'strm_health') {
        await loadStrmHealth(true)
      } else if (activeTab.value === 'queue_failed') {
        await loadQueue(true)
      }
    }, 3500)
  } else if (!needPoll && pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

watch(
  () => [runningJobs.value.length, activeUploads.value.length],
  () => syncPolling(),
)

watch(activeTab, tab => {
  if (tab === 'queue_failed') {
    Promise.all([loadQueue(true), loadFailedUploads(true)])
  } else if (tab === 'strm_health') {
    loadStrmHealth(true)
  } else if (tab === 'share') {
    loadShareRecords()
  } else if (tab === 'logs') {
    loadLogs()
  }
})

// ── 路径对操作 ────────────────────────────────────────────────────────────────

function selectPathPair(pair: QuickPathPair) {
  selectedPairId.value = pair.id
  quickForm.source_dir = pair.source_dir || ''
  quickForm.target_dir = pair.target_dir || ''
  quickForm.storage = pair.storage || config.value?.default_storage || '115-default'
}

function openSavePairDialog() {
  if (!quickForm.source_dir.trim() && !quickForm.target_dir.trim()) {
    notify('请先填写云盘源目录或 STRM 目标目录', 'warning')
    return
  }
  const guess = quickForm.source_dir.trim().split('/').filter(Boolean).pop() || '自定义路径'
  newPairName.value = guess
  savePairDialog.value = true
}

async function saveCurrentPathPair() {
  const name = newPairName.value.trim()
  const src = quickForm.source_dir.trim()
  const dst = quickForm.target_dir.trim()
  if (!name || (!src && !dst)) {
    notify('请填写名称和至少一个目录路径', 'warning')
    return
  }
  savingPair.value = true
  try {
    const nextPairs: QuickPathPair[] = [
      ...savedPathPairs.value,
      {
        id: `pair_${Date.now()}`,
        name,
        source_dir: src,
        target_dir: dst,
        storage: quickForm.storage || config.value?.default_storage || '115-default',
      },
    ]
    const res: any = await props.api.post(`plugin/${props.pluginId}/quick-paths`, {
      quick_path_pairs: nextPairs,
    })
    if (res?.success) {
      config.value = { ...config.value, quick_path_pairs: res.data || nextPairs }
      selectedPairId.value = nextPairs[nextPairs.length - 1].id
      savePairDialog.value = false
      notify('已保存为常用路径对', 'success')
    } else {
      notify(res?.message || '保存失败', 'error')
    }
  } catch (err: any) {
    notify(err?.message || '保存常用路径对异常', 'error')
  } finally {
    savingPair.value = false
  }
}

async function removeSavedPathPair(id: string) {
  const nextPairs = savedPathPairs.value.filter(item => item.id !== id)
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/quick-paths`, {
      quick_path_pairs: nextPairs,
    })
    if (res?.success) {
      config.value = { ...config.value, quick_path_pairs: res.data || nextPairs }
      if (selectedPairId.value === id) selectedPairId.value = ''
      notify('已移除常用路径对', 'success')
    }
  } catch (err: any) {
    notify(err?.message || '移除失败', 'error')
  }
}

// ── 数据拉取 ──────────────────────────────────────────────────────────────────

async function loadOverview(silent = false) {
  if (!props.api?.get) return
  if (!silent) loading.value = true
  try {
    const res: any = await props.api.get(`plugin/${props.pluginId}/overview`)
    if (res?.success && res.data) {
      overview.value = res.data
      if (res.data.cleanup_scan_status) {
        cleanupStatus.value = res.data.cleanup_scan_status
      }
      if (res.data.config) {
        config.value = res.data.config
        if (!quickForm.source_dir && !quickForm.target_dir) {
          if (allPathPairs.value.length > 0) {
            selectPathPair(allPathPairs.value[0])
          } else if (res.data.config.path_mappings?.[0]) {
            quickForm.source_dir = res.data.config.path_mappings[0].mv_cloud_prefix || ''
            quickForm.target_dir = res.data.config.path_mappings[0].mv_strm_prefix || ''
          }
        }
        if (!shareForm.target_path && res.data.config.share_transfer?.default_target_path) {
          shareForm.target_path = res.data.config.share_transfer.default_target_path
        }
      }
      syncPolling()
    }
  } catch (err: any) {
    if (!silent) notify(err?.message || '加载 MediaVault 概览失败', 'error')
  } finally {
    if (!silent) loading.value = false
  }
}

async function loadQueue(silent = false) {
  if (!props.api?.get || !isConfigured.value) return
  try {
    const res: any = await props.api.get(`plugin/${props.pluginId}/queue`)
    if (res?.success && res.data) {
      queueItems.value = Array.isArray(res.data.items) ? res.data.items : []
      queueCounts.queued = Number(res.data.queued || 0)
      queueCounts.processing = Number(res.data.processing || 0)
    }
  } catch (err: any) {
    if (!silent) notify(err?.message || '加载实时队列失败', 'error')
  }
}

async function loadFailedUploads(silent = false) {
  if (!props.api?.get || !isConfigured.value) return
  if (!silent) loading.value = true
  try {
    const res: any = await props.api.get(`plugin/${props.pluginId}/failed-uploads`)
    if (res?.success && res.data) {
      failedEvents.value = res.data.items || []
    } else if (!silent && res?.message) {
      notify(res.message, 'warning')
    }
  } catch (err: any) {
    if (!silent) notify(err?.message || '获取失败上传任务失败', 'error')
  } finally {
    if (!silent) loading.value = false
  }
}

async function loadStrmHealth(silent = false) {
  if (!props.api?.get || !isConfigured.value) return
  if (!silent) loading.value = true
  try {
    const res: any = await props.api.get(`plugin/${props.pluginId}/strm/health`)
    if (res?.success && res.data) {
      cleanupStatus.value = res.data.cleanup || {}
      playHealthItems.value = Array.isArray(res.data.play_health?.items) ? res.data.play_health.items : []
      auditIssues.value = Array.isArray(res.data.audit_issues) ? res.data.audit_issues : []
      if (res.data.strm_gen_status) {
        overview.value = { ...overview.value, strm_gen_status: res.data.strm_gen_status }
      }
      syncPolling()
    }
  } catch (err: any) {
    if (!silent) notify(err?.message || '获取 STRM 体检数据失败', 'error')
  } finally {
    if (!silent) loading.value = false
  }
}

async function loadShareRecords() {
  if (!props.api?.get || !isConfigured.value) return
  try {
    const res: any = await props.api.get(`plugin/${props.pluginId}/share/records`)
    if (res?.success && res.data) {
      shareRecords.value = res.data.items || res.data.records || []
    }
  } catch {
    // 忽略次要记录加载失败
  }
}

async function loadLogs() {
  if (!props.api?.get) return
  try {
    const res: any = await props.api.get(`plugin/${props.pluginId}/logs`)
    if (res?.success) {
      logs.value = res.data || []
    }
  } catch {
    // 忽略日志加载失败
  }
}

async function refreshAll() {
  await loadOverview(false)
  if (!isConfigured.value) return
  await Promise.all([
    loadQueue(true),
    loadFailedUploads(true),
    loadStrmHealth(true),
    loadShareRecords(),
    loadLogs(),
  ])
}

// ── 实时队列与失败重试操作 ────────────────────────────────────────────────────

async function runQueueAction(action: 'skip_delay' | 'cancel' | 'clear', extra: Record<string, any> = {}) {
  actionBusy.value = `queue_${action}_${extra.id ?? extra.file_path ?? ''}`
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/queue/action`, { action, ...extra })
    if (res?.success) {
      notify(res.message || '队列操作已执行', 'success')
      clearQueueConfirm.value = false
      await Promise.all([loadQueue(true), loadOverview(true), loadLogs()])
    } else {
      notify(res?.message || '队列操作失败', 'error')
    }
  } catch (err: any) {
    notify(err?.message || '队列操作异常', 'error')
  } finally {
    actionBusy.value = ''
  }
}

async function retrySingle(ev: FailedUploadEvent, force = false, clearAttempts = false) {
  actionBusy.value = `retry_${ev.id}`
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/retry-uploads`, {
      event_ids: [ev.id],
      force,
      clear_attempts: clearAttempts,
    })
    if (res?.success) {
      notify(res.message || '已提交重试', 'success')
      await Promise.all([loadFailedUploads(true), loadOverview(true), loadLogs()])
    } else {
      notify(res?.message || '重试失败', 'error')
    }
  } catch (err: any) {
    notify(err?.message || '重试请求异常', 'error')
  } finally {
    actionBusy.value = ''
  }
}

async function retryAllSafe(clearAttempts = false) {
  if (!retryableEvents.value.length) {
    notify('当前没有可自动重试的失败项', 'info')
    return
  }
  actionBusy.value = clearAttempts ? 'retry_clear_all' : 'retry_safe'
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/retry-uploads`, {
      event_ids: retryableEvents.value.map(ev => ev.id),
      force: clearAttempts,
      clear_attempts: clearAttempts,
    })
    if (res?.success) {
      notify(res.message || '已批量提交重试', 'success')
      await Promise.all([loadFailedUploads(true), loadOverview(true), loadLogs()])
    } else {
      notify(res?.message || '批量重试失败', 'error')
    }
  } catch (err: any) {
    notify(err?.message || '批量重试异常', 'error')
  } finally {
    actionBusy.value = ''
  }
}

// ── STRM 体检与清理闭环操作 ───────────────────────────────────────────────────

function cleanupItemKey(item: CleanupInvalidItem, idx: number): string {
  return String(item.id ?? item.strm_path ?? idx)
}

function toggleAllCleanup() {
  if (selectedCleanupIds.value.length === invalidCleanupItems.value.length) {
    selectedCleanupIds.value = []
  } else {
    selectedCleanupIds.value = invalidCleanupItems.value.map((it, idx) => cleanupItemKey(it, idx))
  }
}

async function executeSelectedCleanup() {
  const chosen = invalidCleanupItems.value.filter((it, idx) =>
    selectedCleanupIds.value.includes(cleanupItemKey(it, idx)),
  )
  if (!chosen.length) {
    notify('请先勾选需要清理的失效 STRM 项', 'warning')
    return
  }
  actionBusy.value = 'cleanup_execute'
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/strm/cleanup/execute`, { items: chosen })
    if (res?.success) {
      notify(res.message || '已提交清理任务', 'success')
      cleanupConfirmDialog.value = false
      selectedCleanupIds.value = []
      await Promise.all([loadStrmHealth(true), loadOverview(true), loadLogs()])
    } else {
      notify(res?.message || '执行清理失败', 'error')
    }
  } catch (err: any) {
    notify(err?.message || '执行清理异常', 'error')
  } finally {
    actionBusy.value = ''
  }
}

function toggleAllPlayHealth() {
  if (selectedPlayHealthKeys.value.length === playHealthItems.value.length) {
    selectedPlayHealthKeys.value = []
  } else {
    selectedPlayHealthKeys.value = playHealthItems.value.map(it => it.key)
  }
}

async function runPlayHealthAction(keys: string[], action: 'regenerate' | 'handle' | 'ignore') {
  if (!keys.length) {
    notify('请先选择至少一条播放异常项', 'warning')
    return
  }
  actionBusy.value = `ph_${action}_${keys.length === 1 ? keys[0] : 'batch'}`
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/strm/play-health/action`, { keys, action })
    if (res?.success) {
      notify(res.message || '操作成功', 'success')
      selectedPlayHealthKeys.value = selectedPlayHealthKeys.value.filter(k => !keys.includes(k))
      await Promise.all([loadStrmHealth(true), loadOverview(true), loadLogs()])
    } else {
      notify(res?.message || '操作失败', 'error')
    }
  } catch (err: any) {
    notify(err?.message || '操作请求异常', 'error')
  } finally {
    actionBusy.value = ''
  }
}

async function resolveAuditIssue(id: string) {
  actionBusy.value = `audit_${id}`
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/strm/audit/resolve`, { id })
    if (res?.success) {
      notify('审计问题已标记为已解决', 'success')
      await Promise.all([loadStrmHealth(true), loadOverview(true), loadLogs()])
    } else {
      notify(res?.message || '标记失败', 'error')
    }
  } catch (err: any) {
    notify(err?.message || '标记异常', 'error')
  } finally {
    actionBusy.value = ''
  }
}

// ── 运维动作与 Emby 失败明细 ──────────────────────────────────────────────────

async function triggerAction(action: string, extra: Record<string, any> = {}) {
  actionBusy.value = action
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/actions/trigger`, {
      action,
      ...extra,
    })
    if (res?.success) {
      notify(res.message || '操作已触发', 'success')
      await Promise.all([loadOverview(true), loadLogs()])
      if (action === 'cleanup_scan' || action === 'strm_audit_scan') {
        await loadStrmHealth(true)
      }
    } else {
      notify(res?.message || '操作失败', 'error')
    }
  } catch (err: any) {
    notify(err?.message || '触发操作异常', 'error')
  } finally {
    actionBusy.value = ''
  }
}

async function openEmbyFailures(kind: 'mediainfo' | 'thumbnail') {
  embyFailureDialog.kind = kind
  embyFailureDialog.open = true
  embyFailureDialog.loading = true
  embyFailureDialog.items = []
  try {
    const res: any = await props.api.get(`plugin/${props.pluginId}/emby/failures?kind=${kind}`)
    if (res?.success && res.data) {
      embyFailureDialog.items = Array.isArray(res.data.items) ? res.data.items : []
    }
  } catch (err: any) {
    notify(err?.message || '加载失败明细异常', 'error')
  } finally {
    embyFailureDialog.loading = false
  }
}

// ── 分享转存与日志 ────────────────────────────────────────────────────────────

async function parseShare() {
  if (!shareForm.share_url.trim()) {
    notify('请输入 115 分享链接', 'warning')
    return
  }
  shareForm.parsing = true
  shareForm.parsed = null
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/share/parse`, {
      share_url: shareForm.share_url.trim(),
    })
    if (res?.success) {
      shareForm.parsed = res.data || {}
      notify('分享链接解析成功', 'success')
    } else {
      notify(res?.message || '解析失败', 'error')
    }
  } catch (err: any) {
    notify(err?.message || '解析请求异常', 'error')
  } finally {
    shareForm.parsing = false
  }
}

async function receiveShare() {
  if (!shareForm.share_url.trim()) {
    notify('请输入 115 分享链接', 'warning')
    return
  }
  shareForm.receiving = true
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/share/receive`, {
      share_url: shareForm.share_url.trim(),
      receive_code: shareForm.receive_code.trim(),
      target_path: shareForm.target_path.trim(),
    })
    if (res?.success) {
      notify(res.message || '已提交转存', 'success')
      shareForm.share_url = ''
      shareForm.receive_code = ''
      shareForm.parsed = null
      await Promise.all([loadShareRecords(), loadLogs()])
    } else {
      notify(res?.message || '转存失败', 'error')
    }
  } catch (err: any) {
    notify(err?.message || '转存请求异常', 'error')
  } finally {
    shareForm.receiving = false
  }
}

async function clearLogs() {
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/logs/clear`, {})
    if (res?.success) {
      logs.value = []
      notify('联动日志已清空', 'success')
    }
  } catch (err: any) {
    notify(err?.message || '清空失败', 'error')
  }
}

async function handleSaveConfig(newCfg: Record<string, any>) {
  try {
    const res: any = await props.api.post(`plugin/${props.pluginId}/config`, newCfg)
    if (res?.success) {
      config.value = res.data || newCfg
      settingsDialog.value = false
      notify('配置已保存并生效', 'success')
      await refreshAll()
    } else {
      notify(res?.message || '保存配置失败', 'error')
    }
  } catch (err: any) {
    notify(err?.message || '保存配置异常', 'error')
  }
}

function logCategoryLabel(cat: string): string {
  const map: Record<string, string> = {
    upload_retry: '上传重试',
    cloud_guard: '风控护盾',
    queue_action: '队列控制',
    transfer_hook: '入库联动',
    delete_hook: '删片联动',
    strm_cleanup: 'STRM清理',
    strm_health: 'STRM体检',
    strm_audit: 'STRM审计',
    share_transfer: '分享转存',
    manual_action: '手动运维',
  }
  return map[cat] || cat
}

onMounted(() => {
  refreshAll()
})

onBeforeUnmount(() => {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
})
</script>

<template>
  <div class="mv-page">
    <!-- 单行 Neo 极简页头 -->
    <div class="mv-header">
      <div class="mv-header__lead">
        <span class="mv-icon-badge mv-icon-badge--lg">
          <VIcon icon="mdi-cloud-upload" size="18" />
        </span>
        <div class="min-w-0">
          <div class="mv-title">
            <span class="text-truncate">MediaVault 联动管家</span>
            <VChip size="x-small" variant="tonal" :color="isConnected ? 'success' : 'warning'">
              {{ isConnected ? `v${overview.health?.version || 'online'}` : '未连接' }}
            </VChip>
            <VChip v-if="guardRisk.at_risk" size="x-small" variant="tonal" color="error">
              <VIcon icon="mdi-shield-alert-outline" size="12" class="mr-1" />
              风控告警
            </VChip>
          </div>
          <div class="mv-subtitle">
            整理历史 STRM 桥接 · 115 上传队列与风控护盾 · STRM 体检清理闭环 · Emby 增强后处理
          </div>
        </div>
      </div>

      <div class="mv-header__actions">
        <VBtn size="small" variant="text" prepend-icon="mdi-refresh" :loading="loading" @click="refreshAll">
          刷新
        </VBtn>
        <VBtn
          size="small"
          variant="tonal"
          color="primary"
          prepend-icon="mdi-cog-outline"
          @click="settingsDialog = true"
        >
          联动配置
        </VBtn>
      </div>
    </div>

    <!-- 未配置引导空态 -->
    <div v-if="!isConfigured" class="mv-card mv-guide-card">
      <div class="mv-empty-box ma-0">
        <span class="mv-icon-badge mv-icon-badge--lg">
          <VIcon icon="mdi-link-variant" size="20" />
        </span>
        <div class="mv-section-title">尚未连接 MediaVault 实例</div>
        <div class="mv-subtitle text-center" style="max-width: 440px">
          填入 MediaVault 服务地址与 API Key 后，即可启用整理历史 `[STRM]` 路径展示、115 上传队列监控、STRM 体检清理与可视化目录选配。
        </div>
        <VBtn
          size="small"
          color="primary"
          variant="flat"
          prepend-icon="mdi-cog-outline"
          class="mt-2"
          @click="settingsDialog = true"
        >
          立即配置连接
        </VBtn>
      </div>
    </div>

    <template v-else>
      <!-- Neo 凹槽分段导航 -->
      <div class="mv-pills" role="tablist">
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'overview'"
          class="mv-pill"
          :class="{ 'is-active': activeTab === 'overview' }"
          @click="activeTab = 'overview'"
        >
          <VIcon icon="mdi-server" size="15" />
          总览与运维
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'queue_failed'"
          class="mv-pill"
          :class="{ 'is-active': activeTab === 'queue_failed' }"
          @click="activeTab = 'queue_failed'"
        >
          <VIcon icon="mdi-restart" size="15" />
          队列与重试
          <span v-if="queueBadgeCount" class="mv-pill__badge">{{ queueBadgeCount }}</span>
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'strm_health'"
          class="mv-pill"
          :class="{ 'is-active': activeTab === 'strm_health' }"
          @click="activeTab = 'strm_health'"
        >
          <VIcon icon="mdi-pulse" size="15" />
          STRM 体检与清理
          <span v-if="strmHealthBadgeCount" class="mv-pill__badge mv-pill__badge--warn">
            {{ strmHealthBadgeCount }}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'share'"
          class="mv-pill"
          :class="{ 'is-active': activeTab === 'share' }"
          @click="activeTab = 'share'"
        >
          <VIcon icon="mdi-share-variant" size="15" />
          115 分享转存
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'logs'"
          class="mv-pill"
          :class="{ 'is-active': activeTab === 'logs' }"
          @click="activeTab = 'logs'"
        >
          <VIcon icon="mdi-history" size="15" />
          联动日志
        </button>
      </div>

      <!-- 实时运行中任务横幅（仅任务运行中显示） -->
      <div v-if="runningJobs.length" class="mv-card mv-running-banner mb-3">
        <div v-for="job in runningJobs" :key="job.key" class="mv-running-row">
          <div class="d-flex align-center justify-space-between ga-2 mb-1">
            <div class="d-flex align-center ga-2">
              <VProgressCircular indeterminate size="14" width="2" color="primary" />
              <span class="text-body-2 font-weight-medium">{{ job.title }}</span>
            </div>
            <span class="text-caption text-medium-emphasis mv-tabular">{{ job.detail }}</span>
          </div>
          <VProgressLinear
            :model-value="job.progress ?? 0"
            :indeterminate="job.progress === null"
            color="primary"
            height="4"
            rounded
          />
        </div>
      </div>

      <!-- Tab 1: 总览与运维 -->
      <template v-if="activeTab === 'overview'">
        <VRow dense class="mv-stats-grid">
          <VCol cols="12" sm="6" md="3">
            <div class="mv-card mv-stat-card">
              <div class="mv-stat-card__head">
                <span class="mv-card__label">今日 115 上传</span>
                <span class="mv-icon-badge mv-icon-badge--sm">
                  <VIcon icon="mdi-cloud-upload" size="14" />
                </span>
              </div>
              <div class="mv-card__value mv-tabular">{{ formatNumber(todayUpload.count) }}</div>
              <div class="mv-card__meta mv-tabular">
                秒传 {{ formatNumber(todayUpload.instant_count) }} · {{ formatBytes(todayUpload.bytes) }}
              </div>
            </div>
          </VCol>

          <VCol cols="12" sm="6" md="3">
            <div class="mv-card mv-stat-card">
              <div class="mv-stat-card__head">
                <span class="mv-card__label">115 空间与风控</span>
                <VChip
                  size="x-small"
                  variant="tonal"
                  :color="guardRisk.at_risk ? 'error' : 'success'"
                >
                  {{ guardRisk.at_risk ? '风控告警' : '健康' }}
                </VChip>
              </div>
              <div class="mv-card__value mv-tabular">
                {{ drivesSummary.space_used || primaryDrive?.space_used || '-' }}
                <span class="mv-card__unit">/ {{ drivesSummary.space_total || primaryDrive?.space_total || '-' }}</span>
              </div>
              <VProgressLinear
                v-if="driveUsagePercent > 0"
                :model-value="driveUsagePercent"
                :color="guardRisk.at_risk ? 'warning' : 'primary'"
                height="4"
                rounded
                class="mt-2 mb-1"
              />
              <div class="mv-card__meta mv-tabular">
                <template v-if="primaryGuardDrive">
                  24h 请求 {{ formatNumber(primaryGuardDrive.requests_24h) }} · 限流 {{ primaryGuardDrive.rate_limit_24h ?? 0 }}
                </template>
                <template v-else>
                  {{ primaryDrive?.vip_name || '默认 115 实例' }}
                </template>
              </div>
            </div>
          </VCol>

          <VCol cols="12" sm="6" md="3">
            <div class="mv-card mv-stat-card mv-stat-card--clickable" @click="activeTab = 'strm_health'">
              <div class="mv-stat-card__head">
                <span class="mv-card__label">STRM 索引与健康</span>
                <span class="mv-icon-badge mv-icon-badge--sm mv-icon-badge--info">
                  <VIcon icon="mdi-pulse" size="14" />
                </span>
              </div>
              <div class="mv-card__value mv-tabular">{{ formatNumber(strmStats.total) }}</div>
              <div class="mv-card__meta mv-tabular">
                播放异常
                <strong :class="(overview.play_health_summary?.total || 0) > 0 ? 'text-warning' : 'text-success'">
                  {{ overview.play_health_summary?.total ?? 0 }}
                </strong>
                · 待清失效 {{ cleanupStatus.invalid_count ?? 0 }}
              </div>
            </div>
          </VCol>

          <VCol cols="12" sm="6" md="3">
            <div class="mv-card mv-stat-card mv-stat-card--clickable" @click="activeTab = 'queue_failed'">
              <div class="mv-stat-card__head">
                <span class="mv-card__label">实时队列与失败项</span>
                <span class="mv-icon-badge mv-icon-badge--sm" :class="failedEvents.length ? 'mv-icon-badge--error' : 'mv-icon-badge--success'">
                  <VIcon icon="mdi-restart" size="14" />
                </span>
              </div>
              <div class="mv-card__value mv-tabular" :class="failedEvents.length ? 'text-error' : ''">
                {{ failedEvents.length }}
                <span class="mv-card__unit">失败</span>
              </div>
              <div class="mv-card__meta mv-tabular">
                排队 {{ monitorStatus.queued ?? queueCounts.queued }} · 上传中 {{ monitorStatus.uploading_count ?? activeUploads.length }}
              </div>
            </div>
          </VCol>
        </VRow>

        <!-- 目录级快捷运维 -->
        <div class="mv-card mt-3">
          <div class="mv-ops-head">
            <div>
              <div class="mv-section-title">目录级快捷运维</div>
              <div class="mv-subtitle">一键切换常用路径对（自动同步 MediaVault 启用规则），或通过目录选择器点选目标目录</div>
            </div>
            <VBtn size="small" variant="tonal" color="primary" prepend-icon="mdi-plus" @click="openSavePairDialog">
              存为常用
            </VBtn>
          </div>

          <div v-if="allPathPairs.length" class="mv-pair-strip mt-3">
            <div
              v-for="pair in allPathPairs"
              :key="pair.id"
              class="mv-pair-chip"
              :class="{ 'is-active': selectedPairId === pair.id }"
              @click="selectPathPair(pair)"
            >
              <div class="mv-pair-chip__top">
                <VIcon icon="mdi-folder-outline" size="15" />
                <span class="mv-pair-chip__name">{{ pair.name }}</span>
                <span v-if="pair.auto" class="mv-pair-chip__tag">MV</span>
                <button
                  v-else
                  type="button"
                  class="mv-pair-chip__del"
                  title="移除常用路径对"
                  @click.stop="removeSavedPathPair(pair.id)"
                >
                  <VIcon icon="mdi-close" size="13" />
                </button>
              </div>
              <div class="mv-pair-chip__path mv-mono">
                {{ pair.source_dir || '-' }} → {{ pair.target_dir || '默认 STRM' }}
              </div>
            </div>
          </div>

          <VRow dense class="mt-3">
            <VCol cols="12" md="6">
              <VTextField
                v-model="quickForm.source_dir"
                label="云盘源目录（115 网盘路径）"
                placeholder="/media"
                variant="outlined"
                density="compact"
                hide-details
                @update:model-value="selectedPairId = ''"
              >
                <template #append-inner>
                  <VBtn
                    icon="mdi-cloud-outline"
                    size="x-small"
                    variant="text"
                    title="浏览选择 115 网盘目录"
                    @click.stop="
                      openDirPicker('cloud', quickForm.source_dir || '/', quickForm.storage, '选择 115 云盘源目录', res => {
                        quickForm.source_dir = res.path
                        if (res.storage) quickForm.storage = res.storage
                        selectedPairId = ''
                      })
                    "
                  />
                </template>
              </VTextField>
            </VCol>
            <VCol cols="12" md="6">
              <VTextField
                v-model="quickForm.target_dir"
                label="STRM 目标目录（MediaVault 本地路径）"
                placeholder="/media/strm"
                variant="outlined"
                density="compact"
                hide-details
                @update:model-value="selectedPairId = ''"
              >
                <template #append-inner>
                  <VBtn
                    icon="mdi-folder-outline"
                    size="x-small"
                    variant="text"
                    title="浏览选择本地 STRM 目录"
                    @click.stop="
                      openDirPicker('local', quickForm.target_dir || '/', quickForm.storage, '选择 STRM 目标目录', res => {
                        quickForm.target_dir = res.path
                        selectedPairId = ''
                      })
                    "
                  />
                </template>
              </VTextField>
            </VCol>
          </VRow>

          <div class="mv-tile-grid mt-3">
            <button
              type="button"
              class="mv-tile"
              :disabled="actionBusy === 'strm_generate'"
              @click="
                triggerAction('strm_generate', {
                  source_dir: quickForm.source_dir,
                  target_dir: quickForm.target_dir,
                  storage: quickForm.storage,
                })
              "
            >
              <div class="mv-tile__icon mv-icon-badge">
                <VIcon icon="mdi-folder-outline" size="17" />
              </div>
              <div class="mv-tile__body">
                <div class="mv-tile__title">{{ actionBusy === 'strm_generate' ? '启动中...' : '增量生成 STRM' }}</div>
                <div class="mv-tile__desc">按当前云盘目录增量生成 STRM 并实时跟踪进度</div>
              </div>
            </button>

            <button
              type="button"
              class="mv-tile"
              :disabled="actionBusy === 'scrape'"
              @click="triggerAction('scrape', { target_dir: quickForm.target_dir || quickForm.source_dir })"
            >
              <div class="mv-tile__icon mv-icon-badge mv-icon-badge--info">
                <VIcon icon="mdi-auto-fix" size="17" />
              </div>
              <div class="mv-tile__body">
                <div class="mv-tile__title">{{ actionBusy === 'scrape' ? '刮削中...' : '目录刮削' }}</div>
                <div class="mv-tile__desc">补齐当前 STRM 目录的元数据与图片</div>
              </div>
            </button>

            <button
              type="button"
              class="mv-tile"
              :disabled="actionBusy === 'cleanup_scan'"
              @click="
                triggerAction('cleanup_scan', {
                  source_dir: quickForm.source_dir,
                  target_dir: quickForm.target_dir,
                  storage: quickForm.storage,
                })
              "
            >
              <div class="mv-tile__icon mv-icon-badge mv-icon-badge--warning">
                <VIcon icon="mdi-broom" size="17" />
              </div>
              <div class="mv-tile__body">
                <div class="mv-tile__title">{{ actionBusy === 'cleanup_scan' ? '扫描中...' : '失效 STRM 扫描' }}</div>
                <div class="mv-tile__desc">比对云盘与 STRM 目录，完成后在体检页勾选清理</div>
              </div>
            </button>

            <button
              type="button"
              class="mv-tile"
              :disabled="actionBusy === 'orphan_scan'"
              @click="triggerAction('orphan_scan', { source_dir: quickForm.source_dir, storage: quickForm.storage })"
            >
              <div class="mv-tile__icon mv-icon-badge">
                <VIcon icon="mdi-database" size="17" />
              </div>
              <div class="mv-tile__body">
                <div class="mv-tile__title">{{ actionBusy === 'orphan_scan' ? '扫描中...' : '孤立索引扫描' }}</div>
                <div class="mv-tile__desc">
                  {{ orphanStatus.message && orphanStatus.stage !== 'idle' ? orphanStatus.message : '排查当前云盘目录中的孤立记录' }}
                </div>
              </div>
            </button>
          </div>
        </div>

        <!-- 全局监控维护 + Emby 增强后处理 -->
        <VRow dense class="mt-3">
          <VCol cols="12" md="5">
            <div class="mv-card mv-card--full">
              <div class="mv-ops-head">
                <div>
                  <div class="mv-section-title">监控与 115 维护</div>
                  <div class="mv-subtitle">
                    监控服务：{{ monitorStatus.running ? `运行中 (${monitorStatus.active_rules ?? 0} 条启用规则)` : '已停止' }}
                  </div>
                </div>
                <VChip size="x-small" variant="tonal" :color="monitorStatus.running ? 'success' : 'default'">
                  {{ monitorStatus.running ? '运行中' : '空闲' }}
                </VChip>
              </div>

              <div class="mv-action-grid mt-3">
                <VBtn
                  size="small"
                  variant="flat"
                  color="primary"
                  prepend-icon="mdi-play"
                  :loading="actionBusy === 'monitor_sync'"
                  @click="triggerAction('monitor_sync')"
                >
                  监控增量同步
                </VBtn>
                <VBtn
                  size="small"
                  variant="tonal"
                  prepend-icon="mdi-broom"
                  :loading="actionBusy === 'clear_115_attempts'"
                  @click="triggerAction('clear_115_attempts')"
                >
                  清理 115 尝试锁 (.json)
                </VBtn>
                <VBtn
                  size="small"
                  variant="tonal"
                  prepend-icon="mdi-pulse"
                  :loading="actionBusy === 'strm_audit_scan'"
                  @click="triggerAction('strm_audit_scan')"
                >
                  STRM 健康审计
                </VBtn>
              </div>
            </div>
          </VCol>

          <VCol cols="12" md="7">
            <div class="mv-card mv-card--full">
              <div class="mv-section-title">Emby 增强后处理</div>
              <div class="mv-subtitle">支持增量触发、运行中一键停止及查看失败明细</div>

              <div class="mv-emby-list mt-3">
                <!-- MediaInfo -->
                <div class="mv-emby-row">
                  <div class="mv-emby-row__info">
                    <VIcon icon="mdi-filmstrip" size="16" color="primary" />
                    <span class="font-weight-medium">MediaInfo 提取</span>
                    <span class="text-caption text-medium-emphasis mv-tabular">
                      已备 {{ overview.emby?.mediainfo?.backed_up ?? 0 }} · 待补 {{ overview.emby?.mediainfo?.pending ?? 0 }}
                    </span>
                  </div>
                  <div class="d-flex align-center ga-1 flex-wrap">
                    <VBtn
                      v-if="overview.emby?.mediainfo_job?.running"
                      size="x-small"
                      variant="tonal"
                      color="error"
                      prepend-icon="mdi-stop"
                      :loading="actionBusy === 'emby_mediainfo_stop'"
                      @click="triggerAction('emby_mediainfo_stop')"
                    >
                      停止
                    </VBtn>
                    <VBtn
                      v-else
                      size="x-small"
                      variant="tonal"
                      color="primary"
                      prepend-icon="mdi-play"
                      :loading="actionBusy === 'emby_mediainfo'"
                      @click="triggerAction('emby_mediainfo')"
                    >
                      提取缺失
                    </VBtn>
                    <VBtn
                      size="x-small"
                      variant="text"
                      :loading="actionBusy === 'emby_mediainfo_retry'"
                      @click="triggerAction('emby_mediainfo_retry')"
                    >
                      重试失败
                    </VBtn>
                    <VBtn
                      v-if="(overview.emby?.mediainfo?.failed ?? 0) > 0"
                      size="x-small"
                      variant="text"
                      color="error"
                      @click="openEmbyFailures('mediainfo')"
                    >
                      失败({{ overview.emby?.mediainfo?.failed }})
                    </VBtn>
                  </div>
                </div>

                <!-- 缩略图 -->
                <div class="mv-emby-row">
                  <div class="mv-emby-row__info">
                    <VIcon icon="mdi-image" size="16" color="primary" />
                    <span class="font-weight-medium">缩略图生成</span>
                    <span class="text-caption text-medium-emphasis mv-tabular">
                      已完成 {{ overview.emby?.thumbnail?.done ?? 0 }} · 待补 {{ overview.emby?.thumbnail?.pending ?? 0 }}
                    </span>
                  </div>
                  <div class="d-flex align-center ga-1 flex-wrap">
                    <VBtn
                      v-if="overview.emby?.thumbnail_job?.running"
                      size="x-small"
                      variant="tonal"
                      color="error"
                      prepend-icon="mdi-stop"
                      :loading="actionBusy === 'emby_thumbnail_stop'"
                      @click="triggerAction('emby_thumbnail_stop')"
                    >
                      停止
                    </VBtn>
                    <VBtn
                      v-else
                      size="x-small"
                      variant="tonal"
                      color="primary"
                      prepend-icon="mdi-play"
                      :loading="actionBusy === 'emby_thumbnail'"
                      @click="triggerAction('emby_thumbnail')"
                    >
                      生成缺失
                    </VBtn>
                    <VBtn
                      size="x-small"
                      variant="text"
                      :loading="actionBusy === 'emby_thumbnail_retry'"
                      @click="triggerAction('emby_thumbnail_retry')"
                    >
                      重试失败
                    </VBtn>
                    <VBtn
                      v-if="(overview.emby?.thumbnail?.failed ?? 0) > 0"
                      size="x-small"
                      variant="text"
                      color="error"
                      @click="openEmbyFailures('thumbnail')"
                    >
                      失败({{ overview.emby?.thumbnail?.failed }})
                    </VBtn>
                  </div>
                </div>

                <!-- 片头片尾 -->
                <div class="mv-emby-row">
                  <div class="mv-emby-row__info">
                    <VIcon icon="mdi-tune" size="16" color="primary" />
                    <span class="font-weight-medium">片头片尾检测</span>
                    <span class="text-caption text-medium-emphasis mv-tabular">
                      已检测 {{ overview.emby?.intro_skip?.detected ?? 0 }} · 剧集 {{ overview.emby?.intro_skip?.series ?? 0 }}
                    </span>
                  </div>
                  <div class="d-flex align-center ga-1 flex-wrap">
                    <VBtn
                      v-if="overview.emby?.intro_skip_job?.running || overview.emby?.intro_skip_job?.active"
                      size="x-small"
                      variant="tonal"
                      color="error"
                      prepend-icon="mdi-stop"
                      :loading="actionBusy === 'emby_intro_skip_cancel'"
                      @click="triggerAction('emby_intro_skip_cancel')"
                    >
                      取消
                    </VBtn>
                    <VBtn
                      v-else
                      size="x-small"
                      variant="tonal"
                      color="primary"
                      prepend-icon="mdi-play"
                      :loading="actionBusy === 'emby_intro_skip'"
                      @click="triggerAction('emby_intro_skip')"
                    >
                      检测缺失
                    </VBtn>
                  </div>
                </div>
              </div>
            </div>
          </VCol>
        </VRow>
      </template>

      <!-- Tab 2: 上传队列与失败重试 -->
      <template v-else-if="activeTab === 'queue_failed'">
        <!-- CloudGuard 风控状态栏 -->
        <div class="mv-card mb-3" :class="{ 'mv-card--danger': guardRisk.at_risk }">
          <div class="mv-ops-head">
            <div class="d-flex align-center ga-2">
              <span class="mv-icon-badge mv-icon-badge--sm" :class="guardRisk.at_risk ? 'mv-icon-badge--error' : 'mv-icon-badge--success'">
                <VIcon :icon="guardRisk.at_risk ? 'mdi-shield-alert-outline' : 'mdi-shield-check'" size="15" />
              </span>
              <div>
                <div class="mv-section-title">
                  {{ guardRisk.at_risk ? 'CloudGuard 检测到风控/熔断，自动重试已暂停' : 'CloudGuard 风控护盾正常' }}
                </div>
                <div class="mv-subtitle mv-tabular">
                  <template v-if="guardRisk.at_risk && guardRisk.reasons?.length">
                    {{ guardRisk.reasons.join('；') }}
                  </template>
                  <template v-else-if="primaryGuardDrive">
                    {{ primaryGuardDrive.name }} · QPS 上限 {{ primaryGuardDrive.qps_limit ?? '-' }} · 24h 请求
                    {{ formatNumber(primaryGuardDrive.requests_24h) }} · 错误 {{ primaryGuardDrive.errors_24h ?? 0 }} · 限流
                    {{ primaryGuardDrive.rate_limit_24h ?? 0 }}
                  </template>
                  <template v-else>所有云盘实例运行正常，自动巡检重试策略处于就绪状态</template>
                </div>
              </div>
            </div>
            <VChip size="x-small" variant="tonal" :color="guardRisk.at_risk ? 'error' : 'success'">
              {{ guardRisk.at_risk ? `熔断 ${guardRisk.paused_drives} / 风险 ${guardRisk.risk_drives}` : '运行正常' }}
            </VChip>
          </div>
        </div>

        <!-- 实时监控上传队列 -->
        <div class="mv-table-card mb-3">
          <div class="mv-table-head">
            <div>
              <div class="mv-section-title">
                实时监控上传队列
                <VChip size="x-small" variant="tonal" color="primary" class="ml-1">
                  排队 {{ queueCounts.queued }} / 处理中 {{ queueCounts.processing }}
                </VChip>
              </div>
              <div class="mv-subtitle">可对等待延迟中的入库文件一键「跳过延迟」立即触发上传，或取消异常项</div>
            </div>
            <div class="d-flex flex-wrap ga-2">
              <VBtn size="small" variant="text" prepend-icon="mdi-refresh" @click="loadQueue(false)">刷新队列</VBtn>
              <VBtn
                v-if="queueItems.length"
                size="small"
                variant="tonal"
                color="error"
                prepend-icon="mdi-delete-outline"
                @click="clearQueueConfirm = true"
              >
                清空队列
              </VBtn>
            </div>
          </div>

          <div v-if="!queueItems.length && !activeUploads.length" class="mv-empty-box">
            <VIcon icon="mdi-check-circle-outline" size="26" color="success" />
            <div>当前没有排队等待上传的文件</div>
          </div>

          <template v-else>
            <div class="mv-desktop-only">
              <VTable density="comfortable">
                <thead>
                  <tr>
                    <th>文件 / 路径</th>
                    <th>状态</th>
                    <th class="text-right">操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, idx) in queueItems" :key="String(item.id ?? item.file_path ?? idx)">
                    <td>
                      <div class="font-weight-medium">{{ item.file_name || item.file_path || '-' }}</div>
                      <div class="text-caption text-medium-emphasis mv-mono">{{ item.file_path || item.dest_path || '' }}</div>
                    </td>
                    <td class="text-no-wrap">
                      <VChip size="x-small" variant="tonal" color="info">
                        {{ item.status || (item.delay_remaining ? `等待 ${item.delay_remaining}s` : '排队中') }}
                      </VChip>
                    </td>
                    <td class="text-right text-no-wrap">
                      <VBtn
                        v-if="item.file_path"
                        size="x-small"
                        variant="tonal"
                        color="primary"
                        prepend-icon="mdi-play"
                        :loading="actionBusy === `queue_skip_delay_${item.file_path}`"
                        @click="runQueueAction('skip_delay', { file_path: item.file_path })"
                      >
                        跳过延迟
                      </VBtn>
                      <VBtn
                        v-if="item.id !== undefined"
                        size="x-small"
                        variant="text"
                        color="error"
                        class="ml-1"
                        :loading="actionBusy === `queue_cancel_${item.id}`"
                        @click="runQueueAction('cancel', { id: item.id, source: item.source || '' })"
                      >
                        取消
                      </VBtn>
                    </td>
                  </tr>
                </tbody>
              </VTable>
            </div>

            <div class="mv-mobile-only pa-3">
              <div v-for="(item, idx) in queueItems" :key="String(item.id ?? item.file_path ?? idx)" class="mv-mobile-item">
                <div class="d-flex align-center justify-space-between ga-2 mb-1">
                  <span class="font-weight-medium text-body-2 text-truncate">{{ item.file_name || item.file_path }}</span>
                  <VChip size="x-small" variant="tonal" color="info">{{ item.status || '排队中' }}</VChip>
                </div>
                <div class="text-caption text-medium-emphasis mv-mono mb-2">{{ item.file_path || item.dest_path }}</div>
                <div class="d-flex ga-2 justify-end">
                  <VBtn
                    v-if="item.file_path"
                    size="x-small"
                    variant="tonal"
                    color="primary"
                    @click="runQueueAction('skip_delay', { file_path: item.file_path })"
                  >
                    跳过延迟
                  </VBtn>
                  <VBtn
                    v-if="item.id !== undefined"
                    size="x-small"
                    variant="text"
                    color="error"
                    @click="runQueueAction('cancel', { id: item.id, source: item.source || '' })"
                  >
                    取消
                  </VBtn>
                </div>
              </div>
            </div>
          </template>
        </div>

        <!-- 115 上传失败重试队列 -->
        <div class="mv-table-card">
          <div class="mv-table-head">
            <div>
              <div class="mv-section-title">115 上传失败重试队列</div>
              <div class="mv-subtitle">
                自动区分常规可重试、清锁可重传与需人工核对项（当前可重试 {{ retryableEvents.length }} · 需核对 {{ manualConfirmEvents.length }}）
              </div>
            </div>
            <div class="d-flex flex-wrap ga-2">
              <VBtn
                size="small"
                variant="tonal"
                prepend-icon="mdi-broom"
                :loading="actionBusy === 'clear_115_attempts'"
                @click="triggerAction('clear_115_attempts')"
              >
                清理 115 锁文件
              </VBtn>
              <VBtn
                size="small"
                variant="flat"
                color="primary"
                prepend-icon="mdi-restart"
                :loading="actionBusy === 'retry_clear_all'"
                :disabled="!retryableEvents.length"
                @click="retryAllSafe(true)"
              >
                清锁并批量重传 ({{ retryableEvents.length }})
              </VBtn>
            </div>
          </div>

          <div v-if="!failedEvents.length" class="mv-empty-box">
            <VIcon icon="mdi-check-circle" size="28" color="success" />
            <div>当前没有失败的 115 上传任务</div>
          </div>

          <template v-else>
            <div class="mv-desktop-only">
              <VTable density="comfortable">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>文件名 / 目标路径</th>
                    <th>分类</th>
                    <th>失败原因</th>
                    <th>次数</th>
                    <th class="text-right">操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="ev in failedEvents" :key="ev.id">
                    <td class="text-no-wrap mv-tabular">#{{ ev.id }}</td>
                    <td>
                      <div class="font-weight-medium">{{ ev.file_name || '-' }}</div>
                      <div class="text-caption text-medium-emphasis mv-mono">{{ ev.dest_path || ev.file_path }}</div>
                    </td>
                    <td class="text-no-wrap">
                      <VChip
                        size="x-small"
                        variant="tonal"
                        :color="ev.retry_category === 'retryable' ? 'success' : ev.retry_category === 'clear_lock_retry' ? 'info' : 'warning'"
                      >
                        {{ ev.retry_category === 'retryable' ? '可安全重试' : ev.retry_category === 'clear_lock_retry' ? '清锁可重传' : '需人工核对' }}
                      </VChip>
                    </td>
                    <td class="mv-err-cell">{{ ev.error || ev.message || '-' }}</td>
                    <td class="text-no-wrap mv-tabular">{{ ev.auto_attempts }}</td>
                    <td class="text-right text-no-wrap">
                      <VBtn
                        size="x-small"
                        variant="tonal"
                        color="primary"
                        :loading="actionBusy === `retry_${ev.id}`"
                        @click="retrySingle(ev, true, true)"
                      >
                        清锁重传
                      </VBtn>
                      <VBtn
                        size="x-small"
                        variant="text"
                        class="ml-1"
                        :loading="actionBusy === `retry_${ev.id}`"
                        @click="retrySingle(ev, false, false)"
                      >
                        普通重试
                      </VBtn>
                    </td>
                  </tr>
                </tbody>
              </VTable>
            </div>

            <div class="mv-mobile-only pa-3">
              <div v-for="ev in failedEvents" :key="ev.id" class="mv-mobile-item">
                <div class="d-flex align-center justify-space-between ga-2 mb-1">
                  <span class="font-weight-medium text-body-2 text-truncate">#{{ ev.id }} {{ ev.file_name || '-' }}</span>
                  <VChip
                    size="x-small"
                    variant="tonal"
                    :color="ev.retry_category === 'retryable' ? 'success' : ev.retry_category === 'clear_lock_retry' ? 'info' : 'warning'"
                  >
                    {{ ev.retry_category === 'retryable' ? '可重试' : ev.retry_category === 'clear_lock_retry' ? '清锁重传' : '需核对' }}
                  </VChip>
                </div>
                <div class="text-caption text-error mb-1">{{ ev.error || ev.message || '-' }}</div>
                <div class="text-caption text-medium-emphasis mv-mono mb-2">{{ ev.dest_path || ev.file_path }}</div>
                <div class="d-flex align-center justify-space-between">
                  <span class="text-caption text-medium-emphasis mv-tabular">自动重试 {{ ev.auto_attempts }} 次</span>
                  <div class="d-flex ga-1">
                    <VBtn size="x-small" variant="text" @click="retrySingle(ev, false, false)">普通重试</VBtn>
                    <VBtn size="x-small" variant="tonal" color="primary" @click="retrySingle(ev, true, true)">清锁重传</VBtn>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </div>
      </template>

      <!-- Tab 3: STRM 体检与清理闭环 -->
      <template v-else-if="activeTab === 'strm_health'">
        <!-- 区块 A: 播放健康异常 -->
        <div class="mv-table-card mb-3">
          <div class="mv-table-head">
            <div>
              <div class="mv-section-title">
                STRM 播放健康异常（近 7 天）
                <VChip v-if="playHealthItems.length" size="x-small" variant="tonal" color="warning" class="ml-1">
                  {{ playHealthItems.length }} 项
                </VChip>
              </div>
              <div class="mv-subtitle">展示播放失败或路径失效的 STRM，支持批量一键重建或标记已处理</div>
            </div>
            <div class="d-flex flex-wrap ga-2">
              <VBtn
                v-if="playHealthItems.length"
                size="small"
                variant="text"
                @click="toggleAllPlayHealth"
              >
                {{ selectedPlayHealthKeys.length === playHealthItems.length ? '取消全选' : '全选' }}
              </VBtn>
              <VBtn
                size="small"
                variant="tonal"
                :disabled="!selectedPlayHealthKeys.length"
                :loading="actionBusy === 'ph_ignore_batch'"
                @click="runPlayHealthAction(selectedPlayHealthKeys, 'ignore')"
              >
                批量忽略
              </VBtn>
              <VBtn
                size="small"
                variant="flat"
                color="primary"
                prepend-icon="mdi-restore"
                :disabled="!selectedPlayHealthKeys.length"
                :loading="actionBusy === 'ph_regenerate_batch'"
                @click="runPlayHealthAction(selectedPlayHealthKeys, 'regenerate')"
              >
                批量重建 STRM ({{ selectedPlayHealthKeys.length }})
              </VBtn>
            </div>
          </div>

          <div v-if="!playHealthItems.length" class="mv-empty-box">
            <VIcon icon="mdi-check-circle" size="28" color="success" />
            <div>近期无 STRM 播放健康异常</div>
          </div>

          <div v-else class="pa-3 mv-health-list">
            <div v-for="item in playHealthItems" :key="item.key" class="mv-health-row">
              <div class="d-flex align-start ga-2 min-w-0 flex-grow-1">
                <VCheckboxBtn
                  :model-value="selectedPlayHealthKeys.includes(item.key)"
                  density="compact"
                  color="primary"
                  @update:model-value="
                    val => {
                      if (val) selectedPlayHealthKeys = [...selectedPlayHealthKeys, item.key]
                      else selectedPlayHealthKeys = selectedPlayHealthKeys.filter(k => k !== item.key)
                    }
                  "
                />
                <div class="min-w-0 flex-grow-1">
                  <div class="d-flex align-center flex-wrap ga-2">
                    <span class="font-weight-medium text-body-2">{{ item.media_name || item.key }}</span>
                    <VChip size="x-small" variant="tonal" color="warning">
                      {{ item.reason_label || item.reason || '播放异常' }}
                    </VChip>
                    <span class="text-caption text-medium-emphasis mv-tabular">
                      失败 {{ item.failures ?? 1 }} 次 · {{ item.last_client || '-' }}
                    </span>
                  </div>
                  <div v-if="item.cloud_path" class="text-caption text-medium-emphasis mv-mono mt-1">
                    云盘：{{ item.cloud_path }}
                  </div>
                  <div v-if="item.hint" class="text-caption text-medium-emphasis mt-1">
                    {{ item.hint }}
                  </div>
                </div>
              </div>
              <div class="d-flex align-center ga-1 flex-shrink-0">
                <VBtn
                  size="x-small"
                  variant="tonal"
                  color="primary"
                  :loading="actionBusy === `ph_regenerate_${item.key}`"
                  @click="runPlayHealthAction([item.key], 'regenerate')"
                >
                  重建
                </VBtn>
                <VBtn
                  size="x-small"
                  variant="text"
                  :loading="actionBusy === `ph_handle_${item.key}`"
                  @click="runPlayHealthAction([item.key], 'handle')"
                >
                  已处理
                </VBtn>
                <VBtn
                  size="x-small"
                  variant="text"
                  @click="runPlayHealthAction([item.key], 'ignore')"
                >
                  忽略
                </VBtn>
              </div>
            </div>
          </div>
        </div>

        <!-- 区块 B: 失效 STRM 清理闭环 -->
        <div class="mv-table-card mb-3">
          <div class="mv-table-head">
            <div>
              <div class="mv-section-title">
                失效 STRM 扫描与清理
                <VChip v-if="invalidCleanupItems.length" size="x-small" variant="tonal" color="error" class="ml-1">
                  待清理 {{ invalidCleanupItems.length }}
                </VChip>
              </div>
              <div class="mv-subtitle">
                {{ cleanupStatus.running ? '正在扫描比对失效 STRM...' : cleanupStatus.finished_at ? `上次扫描：${cleanupStatus.finished_at}（已扫 ${formatNumber(cleanupStatus.scanned ?? cleanupStatus.total_scanned)} 项）` : '先触发扫描，复核无误后再勾选执行安全清理' }}
              </div>
            </div>
            <div class="d-flex flex-wrap ga-2">
              <VBtn
                size="small"
                variant="tonal"
                prepend-icon="mdi-broom"
                :loading="actionBusy === 'cleanup_scan' || Boolean(cleanupStatus.running)"
                @click="
                  triggerAction('cleanup_scan', {
                    source_dir: quickForm.source_dir,
                    target_dir: quickForm.target_dir,
                    storage: quickForm.storage,
                  })
                "
              >
                触发扫描
              </VBtn>
              <VBtn
                v-if="invalidCleanupItems.length"
                size="small"
                variant="text"
                @click="toggleAllCleanup"
              >
                {{ selectedCleanupIds.length === invalidCleanupItems.length ? '取消全选' : '全选' }}
              </VBtn>
              <VBtn
                v-if="invalidCleanupItems.length"
                size="small"
                variant="flat"
                color="error"
                prepend-icon="mdi-delete-outline"
                :disabled="!selectedCleanupIds.length"
                @click="cleanupConfirmDialog = true"
              >
                清理选中 ({{ selectedCleanupIds.length }})
              </VBtn>
            </div>
          </div>

          <div v-if="!invalidCleanupItems.length" class="mv-empty-box">
            <VIcon icon="mdi-playlist-check" size="26" color="success" />
            <div>当前无待清理的失效 STRM 项</div>
          </div>

          <div v-else class="pa-3 mv-health-list">
            <div
              v-for="(item, idx) in invalidCleanupItems.slice(0, 100)"
              :key="cleanupItemKey(item, idx)"
              class="mv-health-row"
            >
              <div class="d-flex align-start ga-2 min-w-0 flex-grow-1">
                <VCheckboxBtn
                  :model-value="selectedCleanupIds.includes(cleanupItemKey(item, idx))"
                  density="compact"
                  color="error"
                  @update:model-value="
                    val => {
                      const k = cleanupItemKey(item, idx)
                      if (val) selectedCleanupIds = [...selectedCleanupIds, k]
                      else selectedCleanupIds = selectedCleanupIds.filter(x => x !== k)
                    }
                  "
                />
                <div class="min-w-0 flex-grow-1">
                  <div class="text-body-2 font-weight-medium mv-mono">{{ item.strm_path || item.source_path || '-' }}</div>
                  <div class="text-caption text-medium-emphasis">
                    {{ item.reason || '云盘源文件不存在' }}
                    <span v-if="item.cloud_path || item.source_path" class="mv-mono ml-2">
                      ({{ item.cloud_path || item.source_path }})
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div v-if="invalidCleanupItems.length > 100" class="text-caption text-medium-emphasis text-center pt-1">
              仅预览前 100 条（共 {{ invalidCleanupItems.length }} 条），全选将包含全部条目
            </div>
          </div>
        </div>

        <!-- 区块 C: STRM 健康审计问题 -->
        <div class="mv-table-card">
          <div class="mv-table-head">
            <div>
              <div class="mv-section-title">
                STRM 健康审计问题
                <VChip v-if="auditIssues.length" size="x-small" variant="tonal" color="warning" class="ml-1">
                  {{ auditIssues.length }}
                </VChip>
              </div>
              <div class="mv-subtitle">排查重复、空内容或模板异常的 STRM 文件</div>
            </div>
            <VBtn
              size="small"
              variant="tonal"
              prepend-icon="mdi-pulse"
              :loading="actionBusy === 'strm_audit_scan'"
              @click="triggerAction('strm_audit_scan')"
            >
              立即审计扫描
            </VBtn>
          </div>

          <div v-if="!auditIssues.length" class="mv-empty-box">
            <VIcon icon="mdi-check-circle-outline" size="26" color="success" />
            <div>当前无未解决的 STRM 审计问题</div>
          </div>

          <div v-else class="pa-3 mv-health-list">
            <div v-for="issue in auditIssues" :key="issue.id" class="mv-health-row">
              <div class="min-w-0 flex-grow-1">
                <div class="d-flex align-center ga-2">
                  <span class="font-weight-medium text-body-2">{{ issue.title || issue.type || '审计异常' }}</span>
                  <VChip v-if="issue.severity" size="x-small" variant="tonal" color="warning">{{ issue.severity }}</VChip>
                </div>
                <div class="text-caption text-medium-emphasis mv-mono mt-1">
                  {{ issue.strm_path || issue.path || issue.message || issue.detail || '-' }}
                </div>
              </div>
              <VBtn
                size="x-small"
                variant="tonal"
                color="success"
                :loading="actionBusy === `audit_${issue.id}`"
                @click="resolveAuditIssue(issue.id)"
              >
                标记已解决
              </VBtn>
            </div>
          </div>
        </div>
      </template>

      <!-- Tab 4: 115 分享转存 -->
      <template v-else-if="activeTab === 'share'">
        <div class="mv-card">
          <div class="mv-section-title">115 分享链接直连转存</div>
          <div class="mv-subtitle">解析分享信息后一键转存到指定 115 目录，也支持直接发链接到 MP 消息通道自动转存</div>
          <VRow dense class="mt-3">
            <VCol cols="12" md="6">
              <VTextField
                v-model="shareForm.share_url"
                label="115 分享链接"
                placeholder="https://115cdn.com/s/..."
                variant="outlined"
                density="compact"
                hide-details
              />
            </VCol>
            <VCol cols="12" sm="4" md="2">
              <VTextField
                v-model="shareForm.receive_code"
                label="访问码(可选)"
                placeholder="4位访问码"
                variant="outlined"
                density="compact"
                hide-details
              />
            </VCol>
            <VCol cols="12" sm="8" md="4">
              <VTextField
                v-model="shareForm.target_path"
                label="目标网盘目录(可选)"
                placeholder="/media/Inbox"
                variant="outlined"
                density="compact"
                hide-details
              >
                <template #append-inner>
                  <VBtn
                    icon="mdi-cloud-outline"
                    size="x-small"
                    variant="text"
                    title="浏览选择 115 网盘目录"
                    @click.stop="
                      openDirPicker('cloud', shareForm.target_path || '/', config.default_storage || '115-default', '选择转存目标 115 目录', res => {
                        shareForm.target_path = res.path
                      })
                    "
                  />
                </template>
              </VTextField>
            </VCol>
          </VRow>

          <div class="d-flex flex-wrap ga-2 mt-3">
            <VBtn size="small" variant="tonal" prepend-icon="mdi-magnify" :loading="shareForm.parsing" @click="parseShare">
              解析链接
            </VBtn>
            <VBtn size="small" variant="flat" color="primary" prepend-icon="mdi-send" :loading="shareForm.receiving" @click="receiveShare">
              立即转存到 115
            </VBtn>
          </div>

          <div v-if="shareForm.parsed" class="mv-parsed-box mt-3">
            <div class="font-weight-medium text-body-2">
              解析结果：{{ shareForm.parsed.title || shareForm.parsed.share_title || '已解析' }}
            </div>
            <div class="text-caption text-medium-emphasis mv-tabular">
              文件数：{{ shareForm.parsed.count ?? shareForm.parsed.file_count ?? '-' }}
            </div>
          </div>
        </div>

        <div class="mv-table-card mt-3">
          <div class="mv-table-head">
            <div class="mv-section-title">最近转存记录</div>
            <VBtn size="small" variant="text" prepend-icon="mdi-refresh" @click="loadShareRecords">刷新</VBtn>
          </div>
          <div v-if="!shareRecords.length" class="mv-empty-box">
            <VIcon icon="mdi-link-variant" size="26" />
            <div>暂无分享转存记录</div>
          </div>
          <template v-else>
            <div class="mv-desktop-only">
              <VTable density="comfortable">
                <thead>
                  <tr>
                    <th>时间</th>
                    <th>标题 / 链接</th>
                    <th>目标目录</th>
                    <th>状态</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(rec, idx) in shareRecords" :key="rec.id || idx">
                    <td class="text-no-wrap mv-tabular">{{ rec.created_at || '-' }}</td>
                    <td>{{ rec.title || rec.share_title || rec.share_url || '-' }}</td>
                    <td class="mv-mono text-caption">{{ rec.target_path || '-' }}</td>
                    <td>
                      <VChip size="x-small" variant="tonal" :color="rec.status === 'failed' ? 'error' : 'success'">
                        {{ rec.status || 'done' }}
                      </VChip>
                    </td>
                  </tr>
                </tbody>
              </VTable>
            </div>
            <div class="mv-mobile-only pa-3">
              <div v-for="(rec, idx) in shareRecords" :key="rec.id || idx" class="mv-mobile-item">
                <div class="d-flex align-center justify-space-between ga-2 mb-1">
                  <span class="font-weight-medium text-body-2 text-truncate">{{ rec.title || rec.share_title || rec.share_url }}</span>
                  <VChip size="x-small" variant="tonal" :color="rec.status === 'failed' ? 'error' : 'success'">
                    {{ rec.status || 'done' }}
                  </VChip>
                </div>
                <div class="text-caption text-medium-emphasis mv-mono">{{ rec.target_path || '-' }}</div>
                <div class="text-caption text-medium-emphasis mt-1 mv-tabular">{{ rec.created_at || '-' }}</div>
              </div>
            </div>
          </template>
        </div>
      </template>

      <!-- Tab 5: 联动日志 -->
      <template v-else>
        <div class="mv-table-card">
          <div class="mv-table-head">
            <div class="mv-section-title">联动执行日志</div>
            <div class="d-flex flex-wrap ga-2 align-center">
              <VSelect
                v-model="logCategory"
                :items="[
                  { title: '全部分类', value: 'all' },
                  { title: '上传重试', value: 'upload_retry' },
                  { title: '风控护盾', value: 'cloud_guard' },
                  { title: '入库联动', value: 'transfer_hook' },
                  { title: 'STRM体检/清理', value: 'strm_health' },
                  { title: '分享转存', value: 'share_transfer' },
                  { title: '手动运维', value: 'manual_action' },
                ]"
                item-title="title"
                item-value="value"
                variant="outlined"
                density="compact"
                hide-details
                style="width: 145px"
              />
              <VTextField
                v-model="logKeyword"
                placeholder="过滤关键词"
                prepend-inner-icon="mdi-magnify"
                variant="outlined"
                density="compact"
                hide-details
                style="width: 190px"
              />
              <VBtn size="small" variant="text" color="error" prepend-icon="mdi-delete-outline" @click="clearLogs">
                清空
              </VBtn>
            </div>
          </div>

          <div v-if="!filteredLogs.length" class="mv-empty-box">
            <VIcon icon="mdi-history" size="26" />
            <div>暂无联动日志</div>
          </div>
          <template v-else>
            <div class="mv-desktop-only">
              <VTable density="comfortable">
                <thead>
                  <tr>
                    <th>时间</th>
                    <th>分类</th>
                    <th>状态</th>
                    <th>摘要</th>
                    <th>详情</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in filteredLogs" :key="item.id">
                    <td class="text-no-wrap mv-tabular">{{ item.time }}</td>
                    <td class="text-no-wrap">{{ logCategoryLabel(item.category) }}</td>
                    <td class="text-no-wrap">
                      <VChip
                        size="x-small"
                        variant="tonal"
                        :color="item.status === 'error' ? 'error' : item.status === 'warning' ? 'warning' : 'success'"
                      >
                        {{ item.status }}
                      </VChip>
                    </td>
                    <td>{{ item.summary }}</td>
                    <td class="mv-err-cell">{{ item.detail || '-' }}</td>
                  </tr>
                </tbody>
              </VTable>
            </div>
            <div class="mv-mobile-only pa-3">
              <div v-for="item in filteredLogs" :key="item.id" class="mv-mobile-item">
                <div class="d-flex align-center justify-space-between ga-2 mb-1">
                  <span class="text-caption text-medium-emphasis mv-tabular">
                    {{ item.time }} · {{ logCategoryLabel(item.category) }}
                  </span>
                  <VChip
                    size="x-small"
                    variant="tonal"
                    :color="item.status === 'error' ? 'error' : item.status === 'warning' ? 'warning' : 'success'"
                  >
                    {{ item.status }}
                  </VChip>
                </div>
                <div class="text-body-2 font-weight-medium">{{ item.summary }}</div>
                <div v-if="item.detail" class="text-caption text-medium-emphasis mt-1">{{ item.detail }}</div>
              </div>
            </div>
          </template>
        </div>
      </template>
    </template>

    <!-- 存为常用路径对弹窗 -->
    <VDialog v-model="savePairDialog" max-width="440">
      <VCard class="mv-dialog">
        <div class="mv-dialog__header">
          <div class="d-flex align-center ga-2">
            <VIcon icon="mdi-folder-outline" size="18" color="primary" />
            <span class="font-weight-semibold">保存为常用路径对</span>
          </div>
          <VBtn icon="mdi-close" size="small" variant="text" @click="savePairDialog = false" />
        </div>
        <VCardText class="pa-4">
          <VTextField
            v-model="newPairName"
            label="路径对别名（如：全库 / 日番 / 电影）"
            variant="outlined"
            density="compact"
            hide-details="auto"
          />
          <div class="text-caption text-medium-emphasis mv-mono mt-3">
            云盘源目录：{{ quickForm.source_dir || '-' }}
          </div>
          <div class="text-caption text-medium-emphasis mv-mono mt-1">
            STRM 目标目录：{{ quickForm.target_dir || '-' }}
          </div>
          <div class="d-flex justify-end ga-2 mt-4">
            <VBtn size="small" variant="text" @click="savePairDialog = false">取消</VBtn>
            <VBtn size="small" color="primary" variant="flat" :loading="savingPair" @click="saveCurrentPathPair">
              保存
            </VBtn>
          </div>
        </VCardText>
      </VCard>
    </VDialog>

    <!-- 清空队列确认弹窗 -->
    <VDialog v-model="clearQueueConfirm" max-width="420">
      <VCard class="mv-dialog">
        <div class="mv-dialog__header">
          <div class="d-flex align-center ga-2">
            <VIcon icon="mdi-alert-circle-outline" size="18" color="warning" />
            <span class="font-weight-semibold">确认清空监控排队队列</span>
          </div>
          <VBtn icon="mdi-close" size="small" variant="text" @click="clearQueueConfirm = false" />
        </div>
        <VCardText class="pa-4">
          <div class="text-body-2">确定清空 MediaVault 目录监控中等待上传的队列项吗？本地源文件不会被删除。</div>
          <div class="d-flex justify-end ga-2 mt-4">
            <VBtn size="small" variant="text" @click="clearQueueConfirm = false">取消</VBtn>
            <VBtn
              size="small"
              color="error"
              variant="flat"
              :loading="actionBusy.startsWith('queue_clear')"
              @click="runQueueAction('clear')"
            >
              确认清空
            </VBtn>
          </div>
        </VCardText>
      </VCard>
    </VDialog>

    <!-- 失效 STRM 清理二次确认弹窗 -->
    <VDialog v-model="cleanupConfirmDialog" max-width="460">
      <VCard class="mv-dialog">
        <div class="mv-dialog__header">
          <div class="d-flex align-center ga-2">
            <VIcon icon="mdi-alert-circle-outline" size="18" color="error" />
            <span class="font-weight-semibold">确认清理失效 STRM</span>
          </div>
          <VBtn icon="mdi-close" size="small" variant="text" @click="cleanupConfirmDialog = false" />
        </div>
        <VCardText class="pa-4">
          <div class="text-body-2">
            即将通知 MediaVault 删除已勾选的 <strong>{{ selectedCleanupIds.length }}</strong> 项失效 STRM 文件及对应索引记录（仅清理失效 `.strm`，不触碰有效云盘文件）。
          </div>
          <div class="d-flex justify-end ga-2 mt-4">
            <VBtn size="small" variant="text" @click="cleanupConfirmDialog = false">取消</VBtn>
            <VBtn
              size="small"
              color="error"
              variant="flat"
              :loading="actionBusy === 'cleanup_execute'"
              @click="executeSelectedCleanup"
            >
              确认清理
            </VBtn>
          </div>
        </VCardText>
      </VCard>
    </VDialog>

    <!-- Emby 失败明细弹窗 -->
    <VDialog v-model="embyFailureDialog.open" max-width="680" scrollable>
      <VCard class="mv-dialog">
        <div class="mv-dialog__header">
          <div class="d-flex align-center ga-2">
            <VIcon icon="mdi-alert-circle-outline" size="18" color="error" />
            <span class="font-weight-semibold">
              Emby {{ embyFailureDialog.kind === 'thumbnail' ? '缩略图' : 'MediaInfo' }} 失败明细
            </span>
          </div>
          <VBtn icon="mdi-close" size="small" variant="text" @click="embyFailureDialog.open = false" />
        </div>
        <VCardText class="pa-4">
          <div v-if="embyFailureDialog.loading" class="d-flex justify-center py-6">
            <VProgressCircular indeterminate size="24" width="2" color="primary" />
          </div>
          <div v-else-if="!embyFailureDialog.items.length" class="mv-empty-box ma-0">
            <VIcon icon="mdi-check-circle-outline" size="26" color="success" />
            <div>暂无失败明细记录</div>
          </div>
          <div v-else class="mv-health-list">
            <div v-for="(it, idx) in embyFailureDialog.items" :key="idx" class="mv-health-row">
              <div class="min-w-0 flex-grow-1">
                <div class="font-weight-medium text-body-2">{{ it.name || it.title || it.item_name || it.path || '-' }}</div>
                <div class="text-caption text-error mt-1">{{ it.error || it.reason || it.message || '-' }}</div>
              </div>
            </div>
          </div>
        </VCardText>
      </VCard>
    </VDialog>

    <!-- 联动配置弹窗 -->
    <VDialog v-model="settingsDialog" max-width="920" scrollable>
      <VCard class="mv-dialog">
        <div class="mv-dialog__header">
          <div class="d-flex align-center ga-2">
            <VIcon icon="mdi-cog-outline" size="18" color="primary" />
            <span class="font-weight-semibold">MediaVault 联动配置</span>
          </div>
          <VBtn icon="mdi-close" size="small" variant="text" @click="settingsDialog = false" />
        </div>
        <VCardText class="pa-4">
          <Config
            :initial-config="config"
            :api="props.api"
            :plugin-id="props.pluginId"
            :drives="drives"
            embedded
            @save="handleSaveConfig"
            @close="settingsDialog = false"
          />
        </VCardText>
      </VCard>
    </VDialog>

    <!-- 可视化目录选择器弹窗 -->
    <MvDirPickerDialog
      v-model="dirPicker.open"
      :api="props.api"
      :plugin-id="props.pluginId"
      :mode="dirPicker.mode"
      :initial-path="dirPicker.path"
      :initial-storage="dirPicker.storage"
      :drives="drives"
      :title="dirPicker.title"
      @select="handleDirPicked"
    />

    <VSnackbar v-model="snackbar.show" :color="snackbar.color" :timeout="3000">
      {{ snackbar.text }}
    </VSnackbar>
  </div>
</template>

<style scoped>
.mv-page {
  width: 100%;
  max-width: none;
  padding: 2px 0 16px;
}

.mv-tabular {
  font-variant-numeric: tabular-nums;
}

.mv-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  word-break: break-all;
}

.min-w-0 {
  min-width: 0;
}

.mv-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 12px;
  margin-bottom: 14px;
  border-bottom: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
}

.mv-header__lead {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.mv-icon-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: rgba(var(--v-theme-primary), 0.11);
  color: rgb(var(--v-theme-primary));
  flex-shrink: 0;
}

.mv-icon-badge--lg {
  width: 34px;
  height: 34px;
  border-radius: 9px;
}

.mv-icon-badge--sm {
  width: 24px;
  height: 24px;
  border-radius: 6px;
}

.mv-icon-badge--info {
  background: rgba(var(--v-theme-info), 0.12);
  color: rgb(var(--v-theme-info));
}

.mv-icon-badge--success {
  background: rgba(var(--v-theme-success), 0.12);
  color: rgb(var(--v-theme-success));
}

.mv-icon-badge--warning {
  background: rgba(var(--v-theme-warning), 0.13);
  color: rgb(var(--v-theme-warning));
}

.mv-icon-badge--error {
  background: rgba(var(--v-theme-error), 0.12);
  color: rgb(var(--v-theme-error));
}

.mv-title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.3;
  color: rgb(var(--v-theme-on-surface));
}

.mv-subtitle {
  margin-top: 2px;
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.6);
}

.mv-header__actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.mv-pills {
  display: inline-flex;
  flex-wrap: nowrap;
  gap: 2px;
  padding: 3px;
  border-radius: 9px;
  background: var(--mp-tab-groove-bg, rgba(var(--v-theme-on-surface), 0.04));
  border: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
  margin-bottom: 14px;
  max-width: 100%;
  overflow-x: auto;
  scrollbar-width: none;
}

.mv-pills::-webkit-scrollbar {
  display: none;
}

.mv-pill {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 11px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: rgba(var(--v-theme-on-surface), 0.66);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.mv-pill:hover:not(.is-active) {
  color: rgba(var(--v-theme-on-surface), 0.92);
}

.mv-pill.is-active {
  border-color: var(--mp-tab-active-border, rgba(var(--v-theme-on-surface), 0.08));
  background: var(--mp-tab-active-bg, rgb(var(--v-theme-surface)));
  color: rgb(var(--v-theme-on-surface));
  box-shadow: var(--mp-tab-active-shadow, 0 1px 2px rgba(0, 0, 0, 0.08));
  font-weight: 600;
}

.mv-pill__badge {
  padding: 0 5px;
  border-radius: 999px;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  background: rgba(var(--v-theme-error), 0.14);
  color: rgb(var(--v-theme-error));
}

.mv-pill__badge--warn {
  background: rgba(var(--v-theme-warning), 0.16);
  color: rgb(var(--v-theme-warning));
}

.mv-card {
  padding: 14px 16px;
  border-radius: 12px;
  background: rgb(var(--v-theme-surface));
  border: 1px solid var(--mp-border-card, rgba(var(--v-theme-on-surface), 0.08));
}

.mv-card--full {
  height: 100%;
}

.mv-card--danger {
  border-color: rgba(var(--v-theme-error), 0.34);
  background: rgba(var(--v-theme-error), 0.04);
}

.mv-running-banner {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mv-running-row {
  display: flex;
  flex-direction: column;
}

.mv-stat-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: border-color 0.15s ease;
}

.mv-stat-card--clickable {
  cursor: pointer;
}

.mv-stat-card--clickable:hover {
  border-color: var(--mp-border-hover, rgba(var(--v-theme-primary), 0.35));
}

.mv-stat-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mv-card__label {
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.62);
}

.mv-card__value {
  margin-top: 6px;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.2;
  color: rgb(var(--v-theme-on-surface));
}

.mv-card__unit {
  font-size: 12.5px;
  font-weight: 500;
  color: rgba(var(--v-theme-on-surface), 0.56);
}

.mv-card__meta {
  margin-top: 4px;
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.58);
}

.mv-section-title {
  font-size: 14px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
}

.mv-action-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.mv-ops-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}

.mv-pair-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.mv-pair-chip {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 170px;
  max-width: 300px;
  padding: 8px 11px;
  border-radius: 9px;
  background: var(--mp-item-bg, rgba(var(--v-theme-on-surface), 0.025));
  border: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.mv-pair-chip:hover {
  border-color: rgba(var(--v-theme-primary), 0.35);
}

.mv-pair-chip.is-active {
  background: rgba(var(--v-theme-primary), 0.08);
  border-color: rgba(var(--v-theme-primary), 0.45);
}

.mv-pair-chip__top {
  display: flex;
  align-items: center;
  gap: 6px;
}

.mv-pair-chip__name {
  font-size: 13px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mv-pair-chip__tag {
  margin-left: auto;
  padding: 0 5px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 600;
  background: rgba(var(--v-theme-on-surface), 0.08);
  color: rgba(var(--v-theme-on-surface), 0.65);
}

.mv-pair-chip__del {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: rgba(var(--v-theme-on-surface), 0.5);
  cursor: pointer;
}

.mv-pair-chip__del:hover {
  background: rgba(var(--v-theme-error), 0.12);
  color: rgb(var(--v-theme-error));
}

.mv-pair-chip__path {
  font-size: 11px;
  color: rgba(var(--v-theme-on-surface), 0.58);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mv-tile-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(215px, 1fr));
  gap: 10px;
}

.mv-tile {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 11px 12px;
  border-radius: 9px;
  background: var(--mp-item-bg, rgba(var(--v-theme-on-surface), 0.025));
  border: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.mv-tile:hover:not(:disabled) {
  border-color: rgba(var(--v-theme-primary), 0.35);
  background: rgba(var(--v-theme-primary), 0.04);
}

.mv-tile:disabled {
  opacity: 0.6;
  cursor: wait;
}

.mv-tile__icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  flex-shrink: 0;
}

.mv-tile__body {
  min-width: 0;
}

.mv-tile__title {
  font-size: 13px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
}

.mv-tile__desc {
  margin-top: 2px;
  font-size: 11.5px;
  color: rgba(var(--v-theme-on-surface), 0.58);
}

.mv-emby-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mv-emby-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--mp-item-bg, rgba(var(--v-theme-on-surface), 0.025));
  border: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.07));
}

.mv-emby-row__info {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13px;
}

.mv-table-card {
  border-radius: 12px;
  background: rgb(var(--v-theme-surface));
  border: 1px solid var(--mp-border-card, rgba(var(--v-theme-on-surface), 0.08));
  overflow: hidden;
}

.mv-table-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding: 13px 16px;
  border-bottom: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
}

.mv-empty-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 32px 16px;
  border-radius: 12px;
  border: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
  color: rgba(var(--v-theme-on-surface), 0.58);
  margin: 14px;
}

.mv-health-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mv-health-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 9px;
  background: var(--mp-item-bg, rgba(var(--v-theme-on-surface), 0.025));
  border: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.07));
}

.mv-err-cell {
  max-width: 340px;
  font-size: 12px;
  word-break: break-word;
}

.mv-parsed-box {
  padding: 10px 12px;
  border-radius: 9px;
  background: var(--mp-item-bg, rgba(var(--v-theme-on-surface), 0.03));
  border: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
}

.mv-dialog {
  border-radius: 14px !important;
  border: 1px solid var(--mp-border-card, rgba(var(--v-theme-on-surface), 0.08));
}

.mv-dialog__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 50px;
  padding: 0 14px 0 18px;
  border-bottom: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.08));
}

.mv-mobile-only {
  display: none;
}

.mv-mobile-item {
  padding: 10px 12px;
  border-radius: 9px;
  background: var(--mp-item-bg, rgba(var(--v-theme-on-surface), 0.025));
  border: 1px solid var(--mp-border-subtle, rgba(var(--v-theme-on-surface), 0.07));
  margin-bottom: 8px;
}

.mv-mobile-item:last-child {
  margin-bottom: 0;
}

@media (max-width: 768px) {
  .mv-desktop-only {
    display: none;
  }

  .mv-mobile-only {
    display: block;
  }

  .mv-pills {
    width: 100%;
  }

  .mv-pair-chip {
    min-width: 145px;
    flex: 1 1 145px;
  }
}
</style>
