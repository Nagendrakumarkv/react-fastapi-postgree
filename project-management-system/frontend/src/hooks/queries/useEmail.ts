import { useMutation } from '@tanstack/react-query';

import { emailService } from '../../services/api/email.service';

export function useSendTestEmail() {
  return useMutation({
    mutationFn: emailService.sendTestEmail,
  });
}