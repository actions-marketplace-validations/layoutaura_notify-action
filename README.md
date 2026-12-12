# LayoutAura Notify GitHub Action

Send transactional **SMS**, **Email**, and **Push** notifications with automatic multi-provider failover directly from your GitHub Actions workflows using the [LayoutAura Notification Engine](https://layoutaura.com).

## Supported Channels & Providers

- **SMS**: `android_sms`, `msg91`, `twilio`, `fast2sms`
- **Email**: `resend`, `brevo`, `hostinger`, `gmail`, `smtp`
- **Push**: `web_push` (VAPID), `fcm` (Firebase HTTP v1), `apns` (Apple HTTP/2)

## Quick Start

### Send Deployment Email (with Failover)

```yaml
- name: Send deploy notification email
  uses: layoutaura/notify-action@v1
  with:
    client_id: ${{ secrets.LAYOUTAURA_CLIENT_ID }}
    client_secret: ${{ secrets.LAYOUTAURA_CLIENT_SECRET }}
    channel: email
    provider: resend
    to: ops@example.com
    subject: 'Production Deploy Complete'
    message: '<p>Build <strong>${{ github.sha }}</strong> is live.</p>'
    failover: 'true'
    priority_order: '["resend", "brevo", "smtp"]'
```

### Send SMS Alert

```yaml
- name: Send SMS alert
  uses: layoutaura/notify-action@v1
  with:
    client_id: ${{ secrets.LAYOUTAURA_CLIENT_ID }}
    client_secret: ${{ secrets.LAYOUTAURA_CLIENT_SECRET }}
    channel: sms
    provider: msg91
    to: '+919876543210'
    message: 'Deployment failed on ${{ github.repository }} (${{ github.ref_name }})'
```

### Send Push Notification

```yaml
- name: Send push notification
  uses: layoutaura/notify-action@v1
  with:
    client_id: ${{ secrets.LAYOUTAURA_CLIENT_ID }}
    client_secret: ${{ secrets.LAYOUTAURA_CLIENT_SECRET }}
    channel: push
    to: 'user_123'
    title: 'Release Published'
    message: 'Version ${{ github.ref_name }} is now live.'
    url: 'https://layoutaura.com'
```

## Documentation

Full API reference, DLT guide, and SDK docs: [https://layoutaura.com/docs](https://layoutaura.com/docs)
