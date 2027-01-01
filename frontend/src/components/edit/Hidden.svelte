<script lang="ts">
  import Button from 'lus-design/svelte/Button';
  import Logo from 'lus-design/svelte/Logo';
  import Sheet from 'lus-design/svelte/Sheet';
  import type { Block, Group, Service } from '../../lib/api';
  import { t } from '../../lib/i18n';

  interface Props {
    hidden: Block[];
    /** The services the desk has none of: each opens its form. */
    services: Service[];
    /** The groups of the page in front. */
    groups: Group[];
    onclose: () => void;
    onputback: (block: Block, group: Group) => void;
    onconnect: (service: Service, group: Group) => void;
  }
  let { hidden, services, groups, onclose, onputback, onconnect }: Props = $props();

  interface Row {
    id: string;
    name: string;
    block: Pick<Block, 'name' | 'icon' | 'icon_light'>;
    add: (group: Group) => void;
  }
  const rows: Row[] = $derived([
    ...hidden.map((block) => ({ id: block.id, name: block.name, block, add: (group: Group) => onputback(block, group) })),
    ...services.map((service) => ({
      id: `service:${service.kind}`,
      name: service.name,
      block: { name: service.name, icon: service.icon },
      add: (group: Group) => onconnect(service, group)
    }))
  ]);

  /** The row whose groups are shown. */
  let choosing = $state<string>();

  function add(row: Row) {
    if (groups.length === 1) row.add(groups[0]!);
    else choosing = choosing === row.id ? undefined : row.id;
  }
</script>

<Sheet closeLabel={t('close')} title={t('hidden-title')} {onclose}>
  <div class="form">
    {#if rows.length}
      <p class="hint">{t(groups.length ? 'hidden-hint' : 'no-group')}</p>
      <ul class="hidden-list">
        {#each rows as row (row.id)}
          <li>
            <div class="hidden-row">
              <Logo name={row.block.name} icon={row.block.icon} light={row.block.icon_light} />
              <span class="hidden-name">{row.name}</span>
              {#if groups.length}
                <Button
                  variant="secondary"
                  aria-expanded={groups.length > 1 ? choosing === row.id : undefined}
                  onclick={() => add(row)}>{t('put-back')}</Button
                >
              {/if}
            </div>
            {#if choosing === row.id}
              <div class="hidden-groups">
                {#each groups as group (group.id)}
                  <Button variant="secondary" onclick={() => row.add(group)}>{t('put-in', group.name)}</Button>
                {/each}
              </div>
            {/if}
          </li>
        {/each}
      </ul>
    {:else}
      <p class="hint">{t('hidden-empty')}</p>
    {/if}
  </div>
</Sheet>
