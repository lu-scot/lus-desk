<script lang="ts">
  import Chart from 'lus-design/svelte/Chart';
  import type { History } from '../lib/api';
  import { degrees, time } from '../lib/format';
  import { sensor, t } from '../lib/i18n';
  import { SAMPLES } from '../lib/live.svelte';

  let { sensors, history }: { sensors: string[]; history: History } = $props();

  const lines = $derived(
    sensors.map((name) => ({ label: sensor(name), values: history.series[`temperature:${name}`] ?? [] }))
  );
</script>

<Chart {time} empty={t('no-samples')} slots={SAMPLES} {lines} times={history.times} format={degrees} least={20} />
