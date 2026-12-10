<?php
// backend/config/mail.php

class Mailer {
    private static function getLogPath() {
        $logDir = __DIR__ . '/../logs';
        if (!is_dir($logDir)) {
            @mkdir($logDir, 0755, true);
        }
        return $logDir . '/email_log.txt';
    }

    /**
     * Sends an email using SMTP or standard mail(), with development file-log fallback.
     */
    public static function send($to, $subject, $htmlContent, $textContent = '') {
        $fromEmail = getenv('SMTP_FROM_EMAIL') ?: 'noreply@findback.ac.in';
        $fromName = getenv('SMTP_FROM_NAME') ?: 'FindBack Campus Lost & Found';

        $timestamp = date('Y-m-d H:i:s');
        $logEntry = sprintf(
            "[%s] TO: %s | SUBJECT: %s\nBODY:\n%s\n%s\n\n",
            $timestamp,
            $to,
            $subject,
            $textContent ?: strip_tags($htmlContent),
            str_repeat('-', 60)
        );
        @file_put_contents(self::getLogPath(), $logEntry, FILE_APPEND);

        // Try standard PHP mail() if headers permit
        $headers = [
            'MIME-Version: 1.0',
            'Content-type: text/html; charset=UTF-8',
            "From: {$fromName} <{$fromEmail}>",
            "Reply-To: {$fromEmail}",
            'X-Mailer: PHP/' . phpversion()
        ];

        $sent = false;
        try {
            if (function_exists('mail') && ini_get('sendmail_path')) {
                $sent = @mail($to, $subject, $htmlContent, implode("\r\n", $headers));
            }
        } catch (Exception $e) {
            $sent = false;
        }

        return [
            'success' => true,
            'sent' => $sent,
            'logged' => true,
            'recipient' => $to,
            'subject' => $subject
        ];
    }

    /**
     * Dispatches notification to finder when a new claim is submitted
     */
    public static function sendNewClaimNotification($finderEmail, $finderName, $claimantName, $itemName, $claimId = '') {
        if (empty($finderEmail)) return false;

        $subject = "FindBack: New Ownership Claim for '{$itemName}'";
        $html = "
        <div style='font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; rounded: 12px;'>
            <h2 style='color: #1e3a8a; margin-top: 0;'>New Claim Received on FindBack</h2>
            <p>Hello <strong>" . htmlspecialchars($finderName) . "</strong>,</p>
            <p>Student <strong>" . htmlspecialchars($claimantName) . "</strong> has submitted an ownership claim for the item you found: <strong>" . htmlspecialchars($itemName) . "</strong>.</p>
            <div style='background-color: #f8fafc; padding: 15px; border-left: 4px solid #2563eb; margin: 15px 0;'>
                <p style='margin: 0; font-size: 14px; color: #334155;'>
                    Please log into your FindBack student dashboard and review their identifying details and verification proof under <strong>Received Claims</strong> before approving the return.
                </p>
            </div>
            <p style='font-size: 13px; color: #64748b; margin-top: 25px;'>
                Thank you for helping keep your campus honest and connected.<br>
                — The FindBack Team
            </p>
        </div>";

        $text = "Hello {$finderName},\n\nStudent {$claimantName} has submitted an ownership claim for your found item: '{$itemName}'.\n\nPlease log in to your FindBack dashboard under Received Claims to review their proof.\n\n— The FindBack Team";

        return self::send($finderEmail, $subject, $html, $text);
    }

    /**
     * Dispatches notification to claimant when their claim is approved
     */
    public static function sendClaimApprovalNotification($claimantEmail, $claimantName, $finderName, $finderPhone, $itemName, $pickupNote = '') {
        if (empty($claimantEmail)) return false;

        $subject = "FindBack: Your Claim for '{$itemName}' Has Been Approved!";
        $pickupSection = '';
        if (!empty($finderPhone)) {
            $pickupSection .= "<p><strong>Finder Contact Number:</strong> " . htmlspecialchars($finderPhone) . "</p>";
        }
        if (!empty($pickupNote)) {
            $pickupSection .= "<p><strong>Pickup / Verification Instructions:</strong> " . htmlspecialchars($pickupNote) . "</p>";
        }

        $html = "
        <div style='font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; rounded: 12px;'>
            <h2 style='color: #047857; margin-top: 0;'>Good News! Your Claim Was Approved</h2>
            <p>Hello <strong>" . htmlspecialchars($claimantName) . "</strong>,</p>
            <p>Your claim for <strong>" . htmlspecialchars($itemName) . "</strong> was verified and approved by <strong>" . htmlspecialchars($finderName) . "</strong>.</p>
            <div style='background-color: #f0fdf4; padding: 15px; border-left: 4px solid #10b981; margin: 15px 0;'>
                {$pickupSection}
                <p style='margin-top: 10px; font-size: 13px; color: #065f46;'>
                    Please coordinate a safe meeting at a public campus location (such as the campus library, student center, or security desk).
                </p>
            </div>
            <p style='font-size: 13px; color: #64748b; margin-top: 25px;'>
                — The FindBack Team
            </p>
        </div>";

        $text = "Hello {$claimantName},\n\nYour claim for '{$itemName}' was verified and approved by {$finderName}.\n" . ($finderPhone ? "Finder Contact: {$finderPhone}\n" : '') . ($pickupNote ? "Instructions: {$pickupNote}\n" : '') . "\n— The FindBack Team";

        return self::send($claimantEmail, $subject, $html, $text);
    }
}
