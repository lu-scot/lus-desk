<script lang="ts">
  import Button from 'lus-design/svelte/Button';
  import Input from 'lus-design/svelte/Input';
  import Sheet from 'lus-design/svelte/Sheet';
  import { login } from '../lib/api';
  import { t } from '../lib/i18n';

  let { off, onclose, onlogin }: { off: boolean; onclose: () => void; onlogin: () => void } = $props();

  let password = $state('');
  let problem = $state('');
  let waiting = $state(false);

  async function enter(event: SubmitEvent) {
    event.preventDefault();
    waiting = true;
    const refused = await login(password);
    waiting = false;
    if (!refused) return onlogin();
    if (refused === 'failed') problem = t('server-failed');
    else if ('left' in refused) problem = t('wrong-password', String(refused.left));
    else if ('detail' in refused) problem = t('login-refused', refused.detail);
    else problem = t('login-blocked', String(refused.minutes));
  }
</script>

<Sheet closeLabel={t('close')} title={t('edit')} {onclose}>
  {#if off}
    <p>{t('edit-off')}</p>
  {:else}
    <form class="form" onsubmit={enter}>
      <p class="hint">{t('login-lasts')}</p>
      <label>
        {t('password')}
        <Input
          type="password"
          name="password"
          autocomplete="current-password"
          required
          autofocus
          bind:value={password}
          aria-describedby="login-problem"
        />
      </label>
      <p id="login-problem" class="error" role="alert">{problem}</p>
      <Button disabled={waiting}>{t('unlock')}</Button>
    </form>
  {/if}
</Sheet>
