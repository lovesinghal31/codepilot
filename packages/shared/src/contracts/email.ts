export const EMAIL_JOB_NAMES = {
    SEND_WELCOME_EMAIL: 'email.send-welcome',
    SEND_VERIFICATION_EMAIL: 'email.send-verification',
} as const;

export type EmailJobName = (typeof EMAIL_JOB_NAMES)[keyof typeof EMAIL_JOB_NAMES];