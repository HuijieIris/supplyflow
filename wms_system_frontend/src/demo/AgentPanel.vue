<script setup>
import { ref, watch, onBeforeUnmount, nextTick } from 'vue';
import { api, post, stateName, factoryName } from './api';
import { ArrowUp, ArrowUpRight, Bot, CalendarCheck, ChevronRight, CirclePause, ClipboardList, FileText, MapPin, Sparkles, Upload, Wrench } from 'lucide-vue-next';
import ResultCard from './ResultCard.vue';
const props = defineProps({ factory: String, model: Object, full: Boolean });
const emit = defineEmits(['source', 'report', 'changed', 'error']);
const text = ref(''), conversation = ref(''), turns = ref([]), pending = ref(false), activeRun = ref(null), feed = ref(null);
const taskCards = [
  { icon: CirclePause, title: '停机设备查询', description: '查看肇庆园区当前停机设备' },
  { icon: CalendarCheck, title: '检维修计划', description: '汇总各园区本月检维修计划' },
  { icon: ClipboardList, title: '设备保养检查', description: '排查逾期未保养的料箱穿梭车' },
  { icon: Wrench, title: '维修记录查询', description: '查看佛山仓储基地分拣设备维修记录' },
  { icon: Upload, title: '园区数据上报', description: '检查江门仓储基地台账上报进度' },
  { icon: FileText, title: '生成运维月报', description: '汇总华南供应链设备运维数据' },
];
const composer = ref(null);
watch(text, async () => {
  if (!props.full || CSS.supports('field-sizing', 'content')) return;
  await nextTick();
  if (!composer.value) return;
  composer.value.style.height = 'auto';
  composer.value.style.height = `${Math.min(composer.value.scrollHeight, 240)}px`;
});
const suggestions = [
  ['查询肇庆园区当前停机设备。', '查询二厂当前停机设备'],
  ['汇总各园区本月设备检维修计划。', '汇总当前授权工厂本月设备检维修计划'],
  ['检查逾期未保养的料箱穿梭车。', '检查逾期未保养的料箱穿梭车。'],
  ['查询佛山仓储基地分拣设备维修记录。', '查询三厂分拣设备维修记录'],
  ['检查江门仓储基地设备台账上报情况。', '检查四厂设备台账上报情况'],
  ['生成华南供应链设备运维月报。', '汇总一、二、三厂2026年10月资产月报，使用V2模板'],
];
let generation = 0, timer;
watch(() => props.factory, () => { generation++; clearTimeout(timer); conversation.value = ''; turns.value = []; pending.value = false; activeRun.value = null; });
onBeforeUnmount(() => { generation++; clearTimeout(timer); });
async function scroll() { await nextTick(); if (feed.value) feed.value.scrollTop = feed.value.scrollHeight; }
async function send(message = text.value, displayMessage = message) {
  if (!message.trim() || pending.value) return;
  const current = generation; text.value = ''; turns.value.push({ role: 'user', text: displayMessage }); pending.value = true; await scroll();
  try {
    const run = await post('/chat', { message, factory_id: props.factory, conversation_id: conversation.value });
    if (generation !== current) return; conversation.value = run.conversation_id; activeRun.value = run; poll(run.id, current);
  } catch (e) { if (generation === current) { pending.value = false; turns.value.push({ role: 'assistant', error: e.message }); scroll(); } }
}
async function poll(id, current) {
  try {
    const run = await api(`/runs/${id}`); if (current !== generation) return; activeRun.value = run;
    if (['running', 'queued'].includes(run.state)) { timer = setTimeout(() => poll(id, current), 900); return; }
    pending.value = false;
    turns.value.push({ role: 'assistant', run, text: run.question, error: run.error?.message || (['cancelled', 'timeout', 'interrupted'].includes(run.state) ? stateName(run.state) : ''), cards: run.cards || [] });
    await scroll(); emit('changed');
  } catch (e) { if (current === generation) { pending.value = false; turns.value.push({ role: 'assistant', error: e.message }); } }
}
async function cancel() { if (activeRun.value) { try { await post(`/runs/${activeRun.value.id}/cancel`); } catch (e) { emit('error', e.message); } } }
defineExpose({ send });
</script>
<template>
  <section class="agent-panel" :class="{ 'full-agent': full }">
    <header class="agent-header"><div class="agent-avatar"><Bot :size="21" aria-hidden="true" /></div><div><strong>供应链设备助手</strong><small>{{ model?.model || 'DeepSeek' }} · {{ factoryName(factory) }}</small></div><span class="agent-status"><span class="online-dot" :class="{ offline: !model?.configured }" />{{ pending ? '执行中' : model?.configured ? '已配置' : '待配置' }}</span></header>
    <div class="chat-feed" :class="{ 'welcome-feed': full && !turns.length }" ref="feed" aria-live="polite">
      <div v-if="!turns.length && full" class="assistant-welcome">
        <span class="welcome-sparkles"><Sparkles :size="25" aria-hidden="true" /></span>
        <h2>今天需要处理什么任务？</h2>
        <p>查询设备、跟进检维修、协同园区数据，或生成运维月报。</p>
        <div class="assistant-task-grid">
          <button v-for="([label, request], index) in suggestions" :key="label" type="button"
            class="assistant-task-card" @click="send(request, label)">
            <component :is="taskCards[index].icon" class="task-icon" :size="19" aria-hidden="true" />
            <ArrowUpRight class="task-arrow" :size="16" aria-hidden="true" />
            <strong>{{ taskCards[index].title }}</strong>
            <span>{{ taskCards[index].description }}</span>
          </button>
        </div>
      </div>
      <div v-else-if="!turns.length" class="chat-welcome">
        <h3>园区设备运维助手</h3>
        <p>查询设备状态、检查检维修进度，或发起园区设备运维月报。涉及业务修改时需人工确认。</p>
        <div class="suggestions">
          <button v-for="[label, request] in suggestions" :key="label" type="button" @click="send(request, label)">
            {{ label }}<ChevronRight :size="15" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div v-for="(turn, i) in turns" :key="i" class="chat-turn" :class="turn.role"><div v-if="turn.role === 'assistant'" class="assistant-label">✦ 业务助手 <span v-if="turn.run">{{ stateName(turn.run.state) }}</span></div><p v-if="turn.text" class="message-text">{{ turn.text }}</p><div v-if="turn.error" class="inline-error">{{ turn.error }}<small>本次未计为 AI 办理成功。可重试或使用业务页面。</small></div><ResultCard v-for="(card,j) in turn.cards" :key="j" :card="card" @source="emit('source', $event)" @report="emit('report', $event)" @changed="turn.run.state = $event?.cancelled ? 'cancelled' : 'success'; emit('changed')" @error="emit('error', $event)" /><details v-if="turn.run?.trace?.length" class="trace-details"><summary>查看本次工具执行记录</summary><div v-for="(t,j) in turn.run.trace" :key="j" class="trace-item"><span>{{ t.action }}</span><span>{{ stateName(t.state) }}</span></div><small>{{ turn.run.id }}</small></details></div>
      <div v-if="pending" class="working-state"><span class="spinner" /><div><strong>助手正在办理</strong><small>{{ activeRun?.trace?.at(-1)?.action || '正在提交任务' }} · {{ stateName(activeRun?.trace?.at(-1)?.state || 'queued') }}</small></div><button class="text-button" @click="cancel">取消</button></div>
    </div>
    <div class="composer-region">
      <form class="chat-composer" @submit.prevent="send()">
        <textarea ref="composer" v-model="text" :disabled="pending" rows="2" maxlength="4000"
          placeholder="例如：查询肇庆园区当前停机设备。" aria-label="给业务助手的任务"
          @keydown.enter.exact="event => { if (!event.isComposing) { event.preventDefault(); send(); } }" />
        <div class="composer-actions">
          <span v-if="full" class="composer-scope" :title="factoryName(factory)">
            <MapPin :size="15" aria-hidden="true" /><span>{{ factoryName(factory) }}</span>
          </span>
          <small v-else>合成演示数据 · 修改前确认</small>
          <button class="send-button" :disabled="pending || !text.trim()" aria-label="发送任务">
            <ArrowUp :size="19" aria-hidden="true" />
          </button>
        </div>
      </form>
      <p v-if="full" class="composer-note">合成演示数据 · 业务变更需人工确认</p>
    </div>
  </section>
</template>
