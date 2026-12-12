const fs = require('node:fs');

function getInput(name, fallback = '') {
  const key = `INPUT_${name.replace(/ /g, '_').toUpperCase()}`;
  const val = process.env[key];
  return typeof val === 'string' ? val.trim() : fallback;
}

function setOutput(name, value) {
  const outputFile = process.env.GITHUB_OUTPUT;
  const serialized = typeof value === 'string' ? value : JSON.stringify(value);
  if (outputFile) {
    fs.appendFileSync(outputFile, `${name}<<EOF\n${serialized}\nEOF\n`);
  }
}

function parseJsonInput(raw, label) {
  if (!raw) return undefined;
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`Invalid JSON in "${label}": ${err.message}`);
  }
}

async function main() {
  const clientId = getInput('client_id');
  const clientSecret = getInput('client_secret');
  const channel = getInput('channel', 'email').toLowerCase();
  const provider = getInput('provider');
  const to = getInput('to');
  const subject = getInput('subject');
  const title = getInput('title');
  const message = getInput('message');
  const url = getInput('url');
  const templateId = getInput('template_id');
  const variables = parseJsonInput(getInput('variables'), 'variables');
  const failover = getInput('failover', 'false').toLowerCase() === 'true';
  const priorityOrder = parseJsonInput(getInput('priority_order'), 'priority_order');
  const baseUrl = getInput('base_url', 'https://layoutaura.com/api').replace(/\/+$/, '');

  if (!clientId || !clientSecret) {
    throw new Error('Both "client_id" and "client_secret" inputs are required.');
  }
  if (!to) {
    throw new Error('Input "to" is required.');
  }

  let endpoint;
  const payload = {};

  if (channel === 'sms') {
    const smsProvider = provider || 'android_sms';
    endpoint = `${baseUrl}/sms/${encodeURIComponent(smsProvider)}/send`;
    payload.to = to;
    if (message) payload.message = message;
  } else if (channel === 'email') {
    const emailProvider = provider || 'resend';
    endpoint = `${baseUrl}/email/${encodeURIComponent(emailProvider)}/send`;
    payload.to = to;
    if (subject) payload.subject = subject;
    if (message) payload.html = message;
  } else if (channel === 'push') {
    endpoint = provider
      ? `${baseUrl}/push/${encodeURIComponent(provider)}/send`
      : `${baseUrl}/push/send`;
    payload.user_id = to;
    if (title) payload.title = title;
    if (message) payload.body = message;
    if (url) payload.url = url;
  } else {
    throw new Error(`Unsupported channel "${channel}". Expected: sms, email, or push.`);
  }

  if (templateId) payload.template_id = templateId;
  if (variables !== undefined) payload.variables = variables;
  if (failover) payload.failover = true;
  if (priorityOrder !== undefined) payload.priority_order = priorityOrder;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Client-Id': clientId,
      'X-Client-Secret': clientSecret,
      'User-Agent': 'layoutaura-notify-action/1.0.0',
    },
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  setOutput('status', String(res.status));
  setOutput('response', text);

  if (!res.ok) {
    throw new Error(`LayoutAura API request failed (${res.status}): ${text}`);
  }

  console.log(`LayoutAura ${channel} notification sent successfully (${res.status}).`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
