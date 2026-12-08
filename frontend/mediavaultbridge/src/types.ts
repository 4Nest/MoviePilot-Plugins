export interface HostToast {
  success?: (msg: string) => void
  error?: (msg: string) => void
  warning?: (msg: string) => void
  info?: (msg: string) => void
}

export interface PathMappingItem {
  mp_prefix: string
  mv_cloud_prefix: string
  mv_strm_prefix: string
  storage: string
  enabled: boolean
}

export interface QuickPathPair {
  id: string
  name: string
  source_dir: string
  target_dir: string
  storage?: string
  auto?: boolean
}

export interface DriveInstance {
  slug: string
  name: string
  type?: string
  enabled?: boolean
  is_default?: boolean
  user_name?: string
  vip_name?: string
  vip_expire?: string
  space_total?: string
  space_used?: string
  space_remain?: string
  space_total_bytes?: number
  space_used_bytes?: number
}

export interface CloudGuardDrive {
  slug: string
  name: string
  type?: string
  enabled?: boolean
  vip_name?: string
  vip_expire?: string
  used_percent?: number
  qps_limit?: number
  requests_24h?: number
  errors_24h?: number
  rate_limit_24h?: number
  health?: string
  summary?: string
  breaker_active?: boolean
  cooldown_remaining_secs?: number
  trip_reason?: string
}

export interface CloudGuardOverview {
  summary?: {
    total_drives?: number
    paused_drives?: number
    risk_drives?: number
    total_bytes?: number
    used_bytes?: number
  }
  drives?: CloudGuardDrive[]
  risk?: {
    at_risk?: boolean
    paused_drives?: number
    risk_drives?: number
    reasons?: string[]
  }
}

export interface CloudGuardEventItem {
  id?: string | number
  time?: string
  created_at?: string
  drive?: string
  storage?: string
  level?: string
  event_type?: string
  message?: string
  detail?: string
}

export interface OfflineRouteDrive {
  slug: string
  name: string
  type?: string
  type_label?: string
  is_default?: boolean
  cloud_download_default_path?: string
  route?: 'native' | 'bt' | string
  reason?: string
  message?: string
  share_receive?: boolean
  share_transfer_default_path?: string
}

export interface OfflineQuota {
  count?: number
  surplus?: number
  used?: number
  max_size?: number
}

export interface OfflineTaskItem {
  info_hash: string
  name?: string
  url?: string
  size?: number
  percentDone?: number
  display_percent?: number
  rateDownload?: number
  left_time?: number
  add_time?: number
  last_update?: number
  status?: number
  display_status?: string
  status_text?: string
  file_id?: string
  pick_code?: string
  del_path?: string
  available_actions?: string[]
}

export interface OfflineSummary {
  storage?: string
  total?: number
  active?: number
  finished?: number
  failed?: number
  quota_surplus?: number | null
  quota_count?: number | null
  quota_used?: number | null
  quota_max_size?: number | null
  routes?: OfflineRouteDrive[]
  bt_downloader?: Record<string, any>
}

export interface ShareBrowseItem {
  fid?: string
  cid?: string
  id?: string
  n?: string
  name?: string
  file_name?: string
  s?: number
  size?: number
  is_dir?: boolean
  ico?: string
}

export interface DeleteConfirmItem {
  token: string
  file_id?: string
  title?: string
  name?: string
  path?: string
  cloud_path?: string
  created_at?: string
  message?: string
}

export interface MonitorQueueItem {
  id?: string | number
  file_name?: string
  file_path?: string
  dest_path?: string
  source?: string
  status?: string
  delay_remaining?: number
  created_at?: string
}

export interface FailedUploadEvent {
  id: number
  file_name?: string
  file_path?: string
  dest_path?: string
  status?: string
  error?: string
  message?: string
  created_at?: string
  retry_category: 'retryable' | 'clear_lock_retry' | 'manual_confirm'
  retry_reason?: string
  auto_attempts: number
}

export interface PlayHealthItem {
  key: string
  media_name?: string
  cloud_path?: string
  storage_slug?: string
  reason?: string
  reason_label?: string
  hint?: string
  failures?: number
  last_at?: string
  last_client?: string
  strm_paths?: string[]
}

export interface CleanupInvalidItem {
  id?: string | number
  strm_path?: string
  source_path?: string
  cloud_path?: string
  reason?: string
  storage?: string
  [key: string]: any
}

export interface AuditIssueItem {
  id: string
  title?: string
  type?: string
  severity?: string
  path?: string
  strm_path?: string
  message?: string
  detail?: string
  created_at?: string
}

export interface BrowseDirItem {
  name: string
  path: string
  is_dir: boolean
}

export interface BridgeLogItem {
  id: string
  time: string
  category: string
  status: 'success' | 'warning' | 'error' | string
  summary: string
  detail?: string
}

export function formatBytes(bytes?: number | null): string {
  const num = Number(bytes || 0)
  if (!Number.isFinite(num) || num <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let idx = 0
  let val = num
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024
    idx += 1
  }
  return `${val.toFixed(val >= 100 ? 0 : 2)} ${units[idx]}`
}

export function formatSpeed(bps?: number | null): string {
  const num = Number(bps || 0)
  if (!Number.isFinite(num) || num <= 0) return ''
  return `${formatBytes(num)}/s`
}

export function formatNumber(num?: number | null): string {
  const val = Number(num || 0)
  if (!Number.isFinite(val)) return '0'
  return val.toLocaleString('zh-CN')
}

export function formatTimeShort(raw?: string | number | null): string {
  if (raw === null || raw === undefined || raw === '') return '-'
  let date: Date
  if (typeof raw === 'number' || /^\d{9,13}$/.test(String(raw))) {
    const n = Number(raw)
    date = new Date(n > 1e12 ? n : n * 1000)
  } else {
    date = new Date(String(raw))
  }
  if (Number.isNaN(date.getTime())) return String(raw).slice(0, 16)
  const pad = (v: number) => String(v).padStart(2, '0')
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}
