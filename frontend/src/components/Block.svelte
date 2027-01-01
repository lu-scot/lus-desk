<script lang="ts">
  import Card from 'lus-design/svelte/Card';
  import Figures, { type Turn } from 'lus-design/svelte/Figures';
  import Status from 'lus-design/svelte/Status';
  import type { Block } from '../lib/api';
  import { label, t } from '../lib/i18n';
  import { shape as shapeOf } from '../lib/layout';
  import type { Live } from '../lib/live.svelte';
  import { place } from '../lib/place';
  import { figure, shown } from '../lib/format';
  import { recall, remember } from '../lib/storage';
  import Network from './Network.svelte';
  import Temperature from './Temperature.svelte';

  /** The list that holds the blocks wants `li`; the edit mode has its own. */
  let { block, live, as = 'li' }: { block: Block; live: Live; as?: 'li' | 'div' } = $props();

  const widget = $derived(block.widget);
  const shape = $derived(shapeOf(block));
  const container = $derived(live.state.containers[block.id]);
  let turn = $state<Turn>();
  const reading = $derived(live.state.readings[block.id]);
  const saved = $derived(`figures-page-${block.id}`);
  const items = $derived(reading && 'figures' in reading
    ? shown(reading.figures, block.figures).map(item => ({
        id: item.label, label: label(item.label), value: figure(item), alert: item.alert
      }))
    : []);
</script>

<Card
  {as} {shape} style={place(block)} name={block.name} link={block.link}
  icon={block.icon} light={block.icon_light}
  turn={turn && { ...turn, label: t('more-figures', `${turn.at + 1}/${turn.pages}`) }}
>
  {#snippet status()}
    {#if container}<Status state={container} label={t(`container-${container}`)} />{/if}
  {/snippet}
  {#if widget?.type === 'temperature'}
    <Temperature sensors={widget.sensors} history={live.history} />
  {:else if widget?.type === 'network'}
    <Network id={block.id} interface={widget.interface} unit={widget.unit} history={live.history} />
  {:else if widget}
    <Figures {items} bind:turn
      loading={!reading ? t('loading') : undefined}
      error={reading && 'problem' in reading ? t(reading.problem, reading.detail) : undefined}
      page={Number(recall(saved)) || 0}
      onpage={page => remember(saved, String(page))}
    />
  {/if}
</Card>
