// Shared by the Proposals page and the Cinema & Struggle join form.
const formSettings = {
  proposal: {
    recipients: 'peoplesuniversity@sfpirg.ca,puc-core@sfpirg.ca',
    subject: (data) => `Political education proposal: ${String(data.get('Topic or subject')).trim().slice(0, 80)}`,
    sending: 'Sending your proposal…',
    sent: 'Your proposal was submitted. Thank you!',
  },
  'cinema-join': {
    recipients: 'peoplesuniversity@sfpirg.ca',
    subject: (data) => `Cinema & Struggle join request: ${String(data.get('Name')).trim().slice(0, 80)}`,
    sending: 'Sending your form…',
    sent: 'Your form was submitted. Thank you! We will be in touch.',
  },
};
const proposalForm = document.querySelector('#proposal-form');

proposalForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!proposalForm.reportValidity()) return;

  const form = proposalForm.dataset.form;
  const settings = formSettings[form];
  const data = new FormData(proposalForm);
  const answers = [...data.entries()]
    .filter(([, value]) => String(value).trim())
    .map(([question, answer]) => `${question}:\n${String(answer).trim()}`)
    .join('\n\n');
  const endpoint = proposalForm.dataset.endpoint;
  if (!endpoint) {
    window.location.href = `mailto:${settings.recipients}?subject=${encodeURIComponent(settings.subject(data))}&body=${encodeURIComponent(answers)}`;
    return;
  }

  const status = document.querySelector('#proposal-status');
  const button = proposalForm.querySelector('button[type="submit"]');
  const turnstileToken = data.get('cf-turnstile-response');
  if (!turnstileToken) {
    status.textContent = 'Please complete the verification before submitting.';
    return;
  }
  button.disabled = true;
  status.textContent = settings.sending;
  try {
    data.delete('cf-turnstile-response');
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ form, answers: Object.fromEntries(data), turnstileToken }),
    });
    if (!response.ok) throw new Error('The submission could not be confirmed. Please contact PUC before trying again.');
    proposalForm.reset();
    window.turnstile?.reset();
    status.textContent = settings.sent;
  } catch (error) {
    status.textContent = error.message || 'The submission could not be confirmed. Please contact PUC before trying again.';
  } finally {
    button.disabled = false;
  }
});
