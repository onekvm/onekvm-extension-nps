(() => {
  const runtime = window.OneKVMPluginUI.v1
  const { computed, defineComponent, h, onBeforeUnmount, onMounted, ref } = runtime.vue
  const { NAlert, NButton, NInput, NSelect, NSpin, NSwitch, NTag, useMessage } = runtime.naive
  const labels = runtime.i18n.createMessages({
    'zh-TW': { title: 'NPS', description: '連到自建 NPS。隧道在 NPS 管理端建立。', status: '連線狀態', ready: '已設定 vkey，等待連線', missing: '尚未填寫伺服器或 vkey', none: '未設定', server: 'NPS 伺服器', connType: '連線類型', settings: '連線設定', enabled: '啟用 npc', serverAddr: 'NPS 位址', serverHint: '例如 nps.example.com:8024', vkey: '客戶端 vkey', save: '儲存設定', saved: 'NPS 設定已儲存。', refresh: '重新整理' },
    zh: { title: 'NPS', description: '连到自建 NPS。隧道在 NPS 管理端创建。', status: '连接状态', ready: '已配置 vkey，等待连接', missing: '尚未填写服务器或 vkey', none: '未设置', server: 'NPS 服务端', connType: '连接类型', settings: '连接设置', enabled: '启用 npc', serverAddr: 'NPS 地址', serverHint: '例如 nps.example.com:8024', vkey: '客户端 vkey', save: '保存设置', saved: 'NPS 设置已保存。', refresh: '刷新' },
    en: { title: 'NPS', description: 'Connect to a self-hosted NPS. Create tunnels in the NPS web UI.', status: 'Connection status', ready: 'vkey configured, waiting to connect', missing: 'Server or vkey is missing', none: 'Not set', server: 'NPS server', connType: 'Connection type', settings: 'Connection settings', enabled: 'Enable npc', serverAddr: 'NPS address', serverHint: 'For example nps.example.com:8024', vkey: 'Client vkey', save: 'Save settings', saved: 'NPS settings saved.', refresh: 'Refresh' },
  })
  const connOptions = ['tcp', 'tls', 'kcp', 'quic', 'ws', 'wss'].map((value) => ({ label: value, value }))

  const Page = defineComponent({
    name: 'NpsPage',
    props: { host: { type: Object, required: true } },
    setup(props) {
      const initial = props.host.extension.value.settings
      const serviceEnabled = ref(initial.service_enabled !== false)
      const serverAddr = ref(String(initial.server_addr || ''))
      const vkey = ref(String(initial.vkey || ''))
      const connType = ref(String(initial.conn_type || 'tcp'))
      const status = ref({ ready: false, serverAddr: '', connType: 'tcp' })
      const loading = ref(false)
      const busy = ref('')
      const error = ref('')
      const saved = ref('')
      const message = useMessage()
      let timer = null

      const snapshot = () => JSON.stringify([serviceEnabled.value, serverAddr.value, vkey.value, connType.value])
      saved.value = snapshot()
      const dirty = computed(() => snapshot() !== saved.value)
      const valid = computed(() => serverAddr.value.length <= 253 && vkey.value.length <= 4096)

      const unregister = props.host.registerSettings({
        dirty, valid, showHostActions: false,
        collect: () => ({ service_enabled: serviceEnabled.value, server_addr: serverAddr.value, vkey: vkey.value, conn_type: connType.value }),
        reset: (settings) => {
          serviceEnabled.value = settings.service_enabled !== false
          serverAddr.value = String(settings.server_addr || '')
          vkey.value = String(settings.vkey || '')
          connType.value = String(settings.conn_type || 'tcp')
          saved.value = snapshot()
        },
      })

      async function refresh(showSpinner = false) {
        if (loading.value) return
        loading.value = true
        if (showSpinner) busy.value = 'refresh'
        try {
          const next = await props.host.invoke('status')
          status.value = next && typeof next === 'object' && next.response ? next.response : (next || status.value)
          error.value = ''
        } catch (reason) {
          error.value = reason instanceof Error ? reason.message : String(reason)
        } finally {
          loading.value = false
          if (busy.value === 'refresh') busy.value = ''
        }
      }

      async function saveSettings() {
        if (!valid.value || busy.value) return
        busy.value = 'save'
        try {
          if (await props.host.saveSettings()) { saved.value = snapshot(); message.success(labels.saved); await refresh() }
        } finally { busy.value = '' }
      }

      onMounted(() => { void refresh(true); timer = window.setInterval(() => { void refresh(false) }, 4000) })
      onBeforeUnmount(() => { unregister(); if (timer !== null) window.clearInterval(timer) })

      const valueRow = (label, value) => h('div', { class: 'np-value' }, [h('small', label), value ? h('code', value) : h('span', { class: 'np-muted' }, labels.none)])

      return () => h('section', { class: 'np-page' }, [
        h('div', { class: 'np-heading' }, [
          h('p', labels.description),
          h(NButton, { secondary: true, size: 'small', loading: busy.value === 'refresh', disabled: Boolean(busy.value && busy.value !== 'refresh'), onClick: () => refresh(true) }, { default: () => labels.refresh }),
        ]),
        error.value ? h(NAlert, { type: 'error', showIcon: false }, { default: () => error.value }) : null,
        h(NSpin, { show: loading.value && busy.value === 'refresh' }, { default: () => h('article', { class: 'np-status' }, [
          h(NTag, { size: 'small', type: status.value.ready ? 'success' : 'warning', bordered: false }, { default: () => status.value.ready ? labels.ready : labels.missing }),
          h('div', { class: 'np-values' }, [valueRow(labels.server, status.value.serverAddr), valueRow(labels.connType, status.value.connType)]),
        ]) }),
        h('article', { class: 'np-settings' }, [
          h('strong', labels.settings),
          h('label', { class: 'np-switch' }, [h('span', labels.enabled), h(NSwitch, { value: serviceEnabled.value, disabled: Boolean(busy.value), 'onUpdate:value': (value) => { serviceEnabled.value = value } })]),
          h('div', { class: 'np-grid' }, [
            h('label', { class: 'np-span' }, [h('span', labels.serverAddr), h(NInput, { value: serverAddr.value, maxlength: 253, disabled: Boolean(busy.value), 'onUpdate:value': (value) => { serverAddr.value = value } }), h('small', labels.serverHint)]),
            h('label', [h('span', labels.vkey), h(NInput, { value: vkey.value, type: 'password', showPasswordOn: 'click', maxlength: 4096, disabled: Boolean(busy.value), 'onUpdate:value': (value) => { vkey.value = value } })]),
            h('label', [h('span', labels.connType), h(NSelect, { value: connType.value, options: connOptions, disabled: Boolean(busy.value), 'onUpdate:value': (value) => { connType.value = value } })]),
          ]),
          h('div', { class: 'np-save' }, [h(NButton, { type: 'primary', loading: busy.value === 'save', disabled: !dirty.value || !valid.value || Boolean(busy.value && busy.value !== 'save'), onClick: saveSettings }, { default: () => labels.save })]),
        ]),
      ])
    },
  })

  runtime.register('nps', {
    apiVersion: 1,
    component: Page,
    styles: [`
      .np-page { display: grid; gap: 10px; }
      .np-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .np-heading p { margin: 0; color: var(--n-text-color-3, #888); font-size: 13px; line-height: 1.4; }
      .np-status { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; min-height: 36px; padding: 6px 12px; border: 1px solid var(--n-border-color, #444); border-radius: 6px; }
      .np-settings { display: grid; gap: 12px; padding: 14px; border: 1px solid var(--n-border-color, #444); border-radius: 8px; }
      .np-values { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 18px; }
      .np-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 13px; }
      .np-value { display: inline-flex; align-items: baseline; gap: 6px; min-width: 0; }
      .np-settings > label, .np-grid > label { display: grid; gap: 7px; min-width: 0; }
      .np-settings > label.np-switch, .np-grid > label.np-switch { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .np-value code { overflow-wrap: anywhere; color: var(--n-text-color-1, #e5e7eb); font-family: var(--onekvm-font-mono, ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, "Liberation Mono", monospace); font-size: 13px; font-feature-settings: "tnum" 1, "zero" 1; font-variant-numeric: tabular-nums slashed-zero; font-weight: 500; line-height: 1.5; }
      .np-value small, .np-settings small, .np-muted { color: var(--n-text-color-3, #888); }
      .np-switch { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .np-save { display: flex; justify-content: flex-end; }
      @media (min-width: 720px) { .np-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .np-span { grid-column: 1 / -1; } }
      @media (max-width: 719px) { .np-values { grid-template-columns: 1fr; } .np-heading { flex-direction: column; } }
    `],
  })
})()
