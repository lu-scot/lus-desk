<script lang="ts">
  import Button from 'lus-design/svelte/Button';
  import Clock from 'lus-design/svelte/Clock';
  import Group from 'lus-design/svelte/Group';
  import Icon from 'lus-design/svelte/Icon';
  import Notice from 'lus-design/svelte/Notice';
  import PageBar from 'lus-design/svelte/PageBar';
  import Search from 'lus-design/svelte/Search';
  import Toast from 'lus-design/svelte/Toast';
  import { getDesk, type Desk } from './lib/api';
  import { t, locale } from './lib/i18n';
  import { Live } from './lib/live.svelte';
  import Block from './components/Block.svelte';
  import { place } from './lib/place';
  import Login from './components/Login.svelte';

  const live = new Live();
  let desk = $state.raw<Desk>();
  let failed = $state(false);
  let hash = $state(location.hash);
  let mode = $state<'view' | 'login' | 'edit'>('view');
  let loading = false;

  const page = $derived(desk?.pages.find(({ id }) => `#${id}` === hash) ?? desk?.pages[0]);

  async function load(gallery = false) {
    failed = false;
    loading = true;
    try {
      desk = await getDesk(gallery);
    } catch {
      failed = !desk;
    }
    loading = false;
  }

  /** Only who edits downloads this part. */
  const editor = () => import('./components/edit/Editor.svelte');

  async function edit() {
    // The session may have ended since the page was opened.
    await load(true);
    mode = desk?.editing === 'open' ? 'edit' : 'login';
  }

  async function leave(id: string | undefined) {
    await load();
    if (id && id !== page?.id) location.hash = id;
    mode = 'view';
  }

  void load();
  $effect(() => live.start());
  $effect(() => {
    const { revision } = live.state;
    // After a failed try, the next update tries again.
    if (mode !== 'view' || !desk || !revision || revision === desk.revision || loading) return;
    void load();
  });
</script>

<svelte:window onhashchange={() => (hash = location.hash)} />
<svelte:head><title>{desk?.server || "Lu's Desk"}</title></svelte:head>

{#if mode === 'edit' && desk}
  {#await editor()}
    <p role="status">{t('loading')}</p>
  {:then { default: Editor }}
    <Editor {desk} start={page?.id} {live} onclose={leave} />
  {:catch}
    <Notice alert>
      <p>{t('server-failed')}</p>
      <Button onclick={() => location.reload()}>{t('retry')}</Button>
    </Notice>
  {/await}
{:else}
  <header>
    <h1>{page?.name ?? "Lu's Desk"}</h1>
    <Clock {locale} />
  </header>

  <main>
    {#if failed}
      <Notice alert>
        <p>{t('desk-failed')}</p>
        <Button onclick={() => load()}>{t('retry')}</Button>
      </Notice>
    {:else if desk && !page}
      <Notice><p>{t('empty')}</p></Notice>
    {:else if page}
      {#key page.id}
        <div class="canvas">
          {#each page.groups as group (group.id)}
            <Group id={group.id} name={group.name} style={place(group)}>
              {#each group.blocks as block (block.id)}<Block {block} {live} />{/each}
            </Group>
          {/each}
        </div>
      {/key}
    {:else}
      <p class="hidden" role="status">{t('loading')}</p>
    {/if}
  </main>

  {#if desk}
    {#if page}
      <Search
        items={desk.pages.flatMap(({ groups }) => groups.flatMap(({ blocks }) => blocks))}
        label={t('search')}
        empty={t('no-results')}
        limit={6}
      />
    {/if}
    {#if page && desk.pages.length > 1}
      <PageBar label={t('pages')}>
        {#each desk.pages as item (item.id)}
          <a href="#{item.id}" aria-current={item === page ? 'page' : undefined}><span>{item.name}</span></a>
        {/each}
      </PageBar>
    {/if}
    <Button variant="corner" aria-label={t('edit')} title={t('edit')} onclick={edit}><Icon name="pencil" /></Button>
  {/if}
  {#if mode === 'login' && desk}
    <Login off={desk.editing === 'off'} onclose={() => mode === 'login' && (mode = 'view')} onlogin={edit} />
  {/if}
{/if}
<Toast message={live.offline && !failed ? t('offline') : undefined} />
