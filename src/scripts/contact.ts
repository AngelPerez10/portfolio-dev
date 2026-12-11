/**
 * Formulario de contacto: valida con la API nativa y abre el cliente de correo (mailto:)
 * con asunto y cuerpo armados. Sin JS, el form cae a action="mailto:".
 */
export function buildMailto(to: string, subject: string, name: string, email: string, message: string): string {
  const body = `${message.trim()}\n\n— ${name.trim()} <${email.trim()}>`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function initContactForm(): void {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  const status = form?.querySelector<HTMLElement>('[data-contact-status]');
  if (!form || !status) return;
  form.noValidate = true; // mensajes propios; la validez la decide checkValidity()

  const fields = [...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')];
  const setState = (state: 'idle' | 'ok' | 'error', text?: string) => {
    status.dataset.state = state;
    if (text) status.textContent = text;
  };

  for (const f of fields) {
    f.addEventListener('input', () => {
      if (f.getAttribute('aria-invalid') === 'true' && f.checkValidity()) f.removeAttribute('aria-invalid');
    });
    // Igual que :user-invalid en CSS: el error se marca al salir del campo, no mientras se escribe.
    f.addEventListener('blur', () => {
      if (f.matches(':user-invalid')) f.setAttribute('aria-invalid', 'true');
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid: HTMLElement | null = null;
    for (const f of fields) {
      f.value = f.value.trimStart();
      const ok = f.checkValidity() && f.value.trim() !== '';
      if (ok) f.removeAttribute('aria-invalid');
      else {
        f.setAttribute('aria-invalid', 'true');
        firstInvalid ??= f;
      }
    }
    if (firstInvalid) {
      setState('error', form.dataset.msgError);
      firstInvalid.focus();
      return;
    }
    const v = (n: string) => (form.elements.namedItem(n) as HTMLInputElement).value;
    location.href = buildMailto(form.dataset.to!, form.dataset.subject!, v('name'), v('email'), v('message'));
    setState('ok', form.dataset.msgOk);
  });
}

/** Botón «Copiar» junto al correo: solo aparece si hay API de portapapeles. */
export function initCopyEmail(): void {
  const btn = document.querySelector<HTMLButtonElement>('[data-copy]');
  const label = btn?.querySelector<HTMLElement>('[data-copy-label]');
  if (!btn || !label || !navigator.clipboard) return;
  const idle = label.textContent ?? '';
  let timer = 0;
  btn.hidden = false;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy!);
    } catch {
      return;
    }
    btn.dataset.state = 'done';
    label.textContent = btn.dataset.copied ?? idle;
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      delete btn.dataset.state;
      label.textContent = idle;
    }, 2000);
  });
}
