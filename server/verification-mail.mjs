import nodemailer from 'nodemailer'

export function verificationMailer() {
  const { PREPVERSE_SMTP_URL: url, PREPVERSE_SMTP_FROM: from } = process.env
  if (!url || !from) return null
  const smtp = new URL(url)
  if (!['smtp:', 'smtps:'].includes(smtp.protocol)) throw new Error('Invalid SMTP transport')
  smtp.searchParams.set('connectionTimeout', '10000')
  smtp.searchParams.set('greetingTimeout', '10000')
  smtp.searchParams.set('socketTimeout', '15000')
  const transport = nodemailer.createTransport(smtp.href)
  return (email, code) => transport.sendMail({
    from, to: email, subject: 'Your Prepverse verification code',
    text: `Your Prepverse verification code is ${code}. It expires in 10 minutes.\n\nIf you did not request this code, you can ignore this email.`,
  })
}
