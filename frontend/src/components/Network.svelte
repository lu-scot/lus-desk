<script lang="ts">
  import Chart from 'lus-design/svelte/Chart';
  import Segments from 'lus-design/svelte/Segments';
  import type { History, NetworkUnit } from '../lib/api';
  import { speed, time } from '../lib/format';
  import { t } from '../lib/i18n';
  import { recall, remember } from '../lib/storage';
  import { SAMPLES } from '../lib/live.svelte';

  interface Props {
    id: string;
    interface: string;
    unit: NetworkUnit;
    history: History;
  }
  let { id, interface: name, unit, history }: Props = $props();

  /** 10 kB/s: below it, a quiet network would look like a busy one. */
  const QUIET = 10_000;
  const UNITS: [NetworkUnit, string][] = [
    ['bytes', 'B/s'],
    ['bits', 'bit/s']
  ];

  const saved = () => `unit:${id}`;
  // The choice stays on this device; desk.json says what the others see.
  let chosen = $state(recall(saved()) as NetworkUnit | null);
  const current = $derived(chosen ?? unit);

  function choose(next: NetworkUnit) {
    chosen = next;
    remember(saved(), next);
  }

  const lines = $derived([
    { label: t('received'), sign: '↓', values: history.series[`received:${name}`] ?? [] },
    { label: t('sent'), sign: '↑', values: history.series[`sent:${name}`] ?? [] }
  ]);
</script>

<Segments label={t('unit')} items={UNITS} selected={current} onchange={choose} />
<Chart {time} empty={t('no-samples')} slots={SAMPLES} {lines} times={history.times} format={(value) => speed(value, current)} fromZero least={QUIET} />
