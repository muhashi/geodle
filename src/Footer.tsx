import {
  Anchor, Group, Paper, Stack, Text,
} from '@mantine/core';
import { ReactNode } from 'react';


export function Footer({
  onTerms,
  onPrivacy,
  onUpdates,
}: {
  onTerms: () => void;
  onPrivacy: () => void;
  onUpdates: () => void;
}) {
  return (
    <Group justify="center" gap="xs" mt="xl" pb="md">
      <Group gap="4">
        <Text size="sm" c="dimmed">
          by
        </Text>
        <Anchor href="https://muhashi.com/" target="_blank" size="sm" c="ink.6">
          muhashi
        </Anchor>
      </Group>
      <Text c="dimmed" size="sm">&middot;</Text>
      <Anchor component="button" type="button" size="sm" c="dimmed" onClick={onUpdates}>
        Updates
      </Anchor>
      <Text c="dimmed" size="sm">&middot;</Text>
      <Anchor component="button" type="button" size="sm" c="dimmed" onClick={onTerms}>
        Terms
      </Anchor>
      <Text c="dimmed" size="sm">&middot;</Text>
      <Anchor component="button" type="button" size="sm" c="dimmed" onClick={onPrivacy}>
        Privacy
      </Anchor>
    </Group>
  );
}

function StaticPage({ title, onBack, children }: { title: string; onBack: () => void; children: ReactNode }) {
  return (
    <Stack mx="auto" gap="md" py="xl" style={{ maxWidth: 640 }}>
      <Anchor component="button" type="button" size="sm" onClick={onBack} style={{ alignSelf: 'flex-start' }}>
        &larr; Back to home
      </Anchor>
      <Paper p="xl">
        <Stack gap="md">
          <Text fz="xl" fw={700}>{title}</Text>
          <Stack gap="sm">{children}</Stack>
        </Stack>
      </Paper>
    </Stack>
  );
}

export function TermsPage({ onBack }: { onBack: () => void }) {
  return (
    <StaticPage title="Terms of Service" onBack={onBack}>
      <Text size="sm" c="dimmed">
        Effective date: August 12, 2026
      </Text>
      <Text>
        By accessing or using Geodle (the &quot;Website&quot;), you agree to comply with and be bound by these Terms of Service. In these terms, &quot;Geodle,&quot; &quot;we,&quot; &quot;our,&quot; and &quot;us&quot; refer to the operator of the Website. If you do not agree to these terms, please refrain from using the Website.
      </Text>
      <Text size="lg" fw={700}>
        Eligibility
      </Text>
      <Text>
        The Website is not intended for children under 13, and we do not knowingly collect personal information from anyone under 13. By using the Website, you represent that you are at least 13 years old and that you are able to form a binding agreement under the laws applicable to you.
      </Text>
      <Text size="lg" fw={700}>
        Use of Content
      </Text>
      <Text>
        Content on the Website is dedicated to the public domain under the Creative Commons CC0 1.0 Universal license. You are free to copy, modify, distribute, and use the content, even for commercial purposes, without asking permission. This dedication does not extend to third-party trademarks, logos, or content that we do not own, which remain the property of their respective owners.
      </Text>
      <Text size="lg" fw={700}>
        Acceptable Use
      </Text>
      <Text component="div">
        You agree not to misuse the Website. In particular, you agree not to:
        <ul>
          <li>Attempt to gain unauthorized access to any part of the Website or our systems;</li>
          <li>Interfere with or disrupt the integrity or performance of the Website, including through automated scraping or cheating;</li>
          <li>Use the Website to violate any applicable law or the rights of others; or</li>
          <li>Use the Website in any way that is unlawful, harmful, or abusive toward other users.</li>
        </ul>
        We may investigate and take appropriate action against anyone who, in our sole discretion, violates these terms.
      </Text>
      <Text size="lg" fw={700}>
        Privacy Policy
      </Text>
      <Text>
        Your use of the Website is also governed by our Privacy Policy. By using the Website, you consent to the terms of the Privacy Policy.
      </Text>
      <Text size="lg" fw={700}>
        Cookies
      </Text>
      <Text>
        Geodle uses cookies to store your gameplay statistics, such as your streak and scores, directly on your device, and to help us understand how the Website is used via Google Analytics. For more detail on the cookies and tracking technologies we use, see our Privacy Policy.
      </Text>
      <Text size="lg" fw={700}>
        Third-Party Services
      </Text>
      <Text>
        The Website integrates with third-party services, including analytics (Google Analytics via Google Tag Manager) and engagement tools (Playlight). Your use of those services is governed by their own terms and privacy policies, and we are not responsible for the content, practices, or availability of any third-party service.
      </Text>
      <Text size="lg" fw={700}>
        Disclaimer of Warranty
      </Text>
      <Text>
        The Website is provided &quot;as is&quot; without any warranties, expressed or implied. Geodle makes no representations or warranties regarding the accuracy or completeness of the content on the Website.
      </Text>
      <Text size="lg" fw={700}>
        Limitation of Liability
      </Text>
      <Text>
        Geodle shall not be liable for any direct, indirect, incidental, consequential, or punitive damages arising out of your use or inability to use the Website.
      </Text>
      <Text size="lg" fw={700}>
        Termination
      </Text>
      <Text>
        We may suspend or restrict your access to the Website at any time, with or without notice, if we believe you have violated these terms or for any other reason at our discretion. Provisions that by their nature should survive termination, including content ownership, disclaimers, and limitations of liability, will continue to apply.
      </Text>
      <Text size="lg" fw={700}>
        Governing Law
      </Text>
      <Text>
        These terms are governed by and construed in accordance with applicable law, without regard to conflict-of-law principles. Any disputes arising from these terms or your use of the Website will be resolved in the courts of competent jurisdiction applicable to the operator.
      </Text>
      <Text size="lg" fw={700}>
        Changes to Terms
      </Text>
      <Text>
        Geodle reserves the right to modify these terms at any time. Changes will be posted here with an updated &quot;Last Updated&quot; date. Your continued use of the Website after any changes constitutes your acceptance of the new terms.
      </Text>
      <Text size="lg" fw={700}>
        Contact Us
      </Text>
      <Text>
        If you have any questions about these Terms of Service, please contact us at hello [at symbol] geodle [dot symbol] me
      </Text>
    </StaticPage>
  );
}

export function PrivacyPage({ onBack }: { onBack: () => void }) {
  return (
    <StaticPage title="Privacy Policy" onBack={onBack}>
      <Text size="sm" c="dimmed">
        Effective date: December 18, 2026
      </Text>
      <Text>
        At Geodle (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;), we prioritize your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, and safeguard your data when you visit and use geodle.me (&quot;the Website&quot;). By using Geodle, you agree to the terms outlined in this Privacy Policy.
      </Text>
      <Text size="lg" fw={700}>
        Information Collected
      </Text>
      <Text component="div">
        Geodle does not require an account, login, or any payment to play. We do not collect names, email addresses, or other information you might use to sign up for a typical website. The only information we collect is:
        <ul>
          <li>Automatically Collected Information: Device information, IP address, browser type, operating system, and general usage data (such as pages viewed and session duration).</li>
          <li>Analytics Identifiers: Cookies and pseudonymous identifiers set by Google Tag Manager / Google Analytics to help us understand how the Website is used.</li>
          <li>Advertising Identifiers: Cookies and identifiers set by Mediavine to serve and personalize ads. See &quot;Mediavine Programmatic Advertising&quot; below.</li>
          <li>Gameplay Data: We store your game statistics such as your streak, scores, and past results, in cookies on your own device so they persist between visits. This data stays local to your browser; we do not collect or store it on our servers.</li>
          <li>Engagement Identifiers: Cookies or identifiers set by Playlight (see &quot;Other Third-Party Services&quot; below) on game results pages.</li>
        </ul>
      </Text>
      <Text size="lg" fw={700}>
        How We Use Your Information
      </Text>
      <Text component="div">We use the collected data for the following purposes:
        <ul>
          <li>To provide and improve the Geodle game and its features.</li>
          <li>To analyze traffic and understand user behavior via Google Analytics (loaded through Google Tag Manager), including aggregated metrics on sessions, page views, and feature engagement.</li>
          <li>To identify and fix bugs or technical issues.</li>
        </ul>
      </Text>
      <Text size="lg" fw={700}>
        Sharing Your Information
      </Text>
      <Text component="div">
        We do not sell your personal information. The third parties that receive data about your visit are:
        <ul>
          <li>Google Analytics / Google Tag Manager, used for website analytics. Google&apos;s handling of this data is described at <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer noopener nofollow">https://policies.google.com/technologies/partner-sites</a>.</li>
          <li>Mediavine, used to serve advertisements. See &quot;Mediavine Programmatic Advertising&quot; below.</li>
          <li>Playlight, an exit-intent engagement SDK loaded on game results pages that may recommend related sites you might enjoy. See &quot;Other Third-Party Services&quot; below for details.</li>
        </ul>
        We may also disclose information if required by law or to protect our rights, safety, or property.
      </Text>
      <Text size="lg" fw={700}>
        Data Storage and Security
      </Text>
      <Text>
        Your data is stored securely and protected against unauthorized access, alteration, or destruction. We use industry-standard security practices. However, no method of transmission over the Internet is entirely secure.
      </Text>
      <Text size="lg" fw={700}>
        Your Rights
      </Text>
      <Text>
        We respect your legal rights regarding the data we collect about you. As part of our operations, we share analytics, game and owner data with our third-party partners for processing purposes.
      </Text>
      <Text size="lg" fw={700}>
        Cookies and Tracking Technologies
      </Text>
      <Text component="div">
        We use cookies for a few different purposes:
        <ul>
          <li>Gameplay cookies: We use cookies to store your streak, scores, and past results directly on your device, so your progress carries over between visits. These stay on your device and are not sent to us.</li>
          <li>Analytics cookies: We use Google Tag Manager to load Google Analytics, which sets cookies and collects pseudonymous usage data (such as pages viewed and session duration) to help us understand how the Website is used.</li>
          <li>Advertising cookies: See &quot;Mediavine Programmatic Advertising&quot; below.</li>
          <li>Engagement cookies: Playlight, loaded on game results pages, may set its own cookies or identifiers to recommend related sites. See <a href="https://playlight.dev/privacy" target="_blank" rel="noreferrer noopener nofollow">Playlight Privacy Policy</a> for details.</li>
        </ul>
        You can control or disable cookies through your browser settings at any time. Disabling cookies may affect some features of the Website — including your saved streak and scores, which are stored only in cookies and will be lost if cookies are cleared.
      </Text>
      <Text size="lg" fw={700}>
        Mediavine Programmatic Advertising (Ver 1.1)
      </Text>
      <Text component="div">
        The Website works with Mediavine to manage third-party interest-based advertising appearing on the Website. Mediavine serves content and advertisements when you visit the Website, which may use first and third-party cookies. A cookie is a small text file which is sent to your computer or mobile device (referred to in this policy as a “device”) by the web server so that a website can remember some information about your browsing activity on the Website.
        <p>First party cookies are created by the website that you are visiting. A third-party cookie is frequently used in behavioral advertising and analytics and is created by a domain other than the website you are visiting. Third-party cookies, tags, pixels, beacons and other similar technologies (collectively, “Tags”) may be placed on the Website to monitor interaction with advertising content and to target and optimize advertising. Each internet browser has functionality so that you can block both first and third-party cookies and clear your browser’s cache. The "help" feature of the menu bar on most browsers will tell you how to stop accepting new cookies, how to receive notification of new cookies, how to disable existing cookies and how to clear your browser’s cache. For more information about cookies and how to disable them, you can consult the information at <a href="https://www.allaboutcookies.org/manage-cookies/" target="_blank" rel="noreferrer noopener nofollow">All About Cookies</a>.</p>
        <p>Without cookies you may not be able to take full advantage of the Website content and features. Please note that rejecting cookies does not mean that you will no longer see ads when you visit our Site. In the event you opt-out, you will still see non-personalized advertisements on the Website.</p>
        <p>The Website collects the following data using a cookie when serving personalized ads:</p>
        <ul><li>IP Address</li><li>Operating System type</li><li>Operating System version</li><li>Device Type</li><li>Language of the website</li><li>Web browser type</li><li>Email (in hashed form)</li></ul>
        <p>Mediavine Partners (companies listed below with whom Mediavine shares data) may also use this data to link to other end user information the partner has independently collected to deliver targeted advertisements. Mediavine Partners may also separately collect data about end users from other sources, such as advertising IDs or pixels, and link that data to data collected from Mediavine publishers in order to provide interest-based advertising across your online experience, including devices, browsers and apps. This data includes usage data, cookie information, device information, information about interactions between users and advertisements and websites, geolocation data, traffic data, and information about a visitor’s referral source to a particular website. Mediavine Partners may also create unique IDs to create audience segments, which are used to provide targeted advertising.</p>
        <p>If you would like more information about this practice and to know your choices to opt-in or opt-out of this data collection, please visit <a href="https://thenai.org/opt-out/" target="_blank" rel="noreferrer noopener nofollow">National Advertising Initiative opt out page</a>. You may also visit <a href="http://optout.aboutads.info/#/" target="_blank" rel="noreferrer noopener nofollow">Digital Advertising Alliance website</a> and <a href="http://optout.networkadvertising.org/#" target="_blank" rel="noreferrer noopener nofollow">Network Advertising Initiative website</a> to learn more information about interest-based advertising. You may download the AppChoices app at <a href="https://youradchoices.com/appchoices" target="_blank" rel="noreferrer noopener nofollow">Digital Advertising Alliance’s AppChoices app</a> to opt out in connection with mobile apps, or use the platform controls on your mobile device to opt out.</p>
        <p>For specific information about Mediavine Partners, the data each collects and their data collection and privacy policies, please visit <a href="https://www.mediavine.com/ad-partners/" target="_blank" rel="noreferrer noopener nofollow">Mediavine Partners</a>.</p>
      </Text>
      <Text size="lg" fw={700}>
        Other Third-Party Services
      </Text>
      <Text component="div">
        <ul>
          <li>Playlight: We load the Playlight SDK on the Website. Playlight may set cookies or identifiers to recommend related sites you might enjoy. See <a href="https://playlight.dev/privacy" target="_blank" rel="noreferrer noopener nofollow">Playlight Privacy Policy</a> for details.</li>
        </ul>
      </Text>
      <Text size="lg" fw={700}>
        Children&apos;s Privacy
      </Text>
      <Text>
        Geodle is not intended for children under 13, and we do not knowingly collect their data. Contact us if you believe a child has provided information to us.
      </Text>
      <Text size="lg" fw={700}>
        Changes to This Privacy Policy
      </Text>
      <Text>
        We may update this Privacy Policy periodically. Changes will be posted here with an updated &quot;Effective Date&quot;. Please review this policy regularly.
      </Text>
      <Text size="lg" fw={700}>
        Contact Us
      </Text>
      <Text>
        If you have any questions or concerns about this Privacy Policy, please contact us at: hello [at symbol] geodle [dot symbol] me
      </Text>

    </StaticPage>
  );
}

export function UpdatesPage({ onBack }: { onBack: () => void }) {
  return (
    <StaticPage title="Updates" onBack={onBack}>
      <Update
        date="Jan 2, 2027"
        lines={[
          "Add beta of new game mode: Country Chain!",
          "Update most populous religions to reflect latest data: <ul><li>Eritrea: Christianity → Islam</li><li>Netherlands: Christianity → No religion</li><li>New Zealand: Christianity → No religion</li><li>Nigeria: Christianity → Islam</li><li>Japan: No religion → Buddhism</li></ul>",
        ]}
      />
      <Update
        date="Dec 31, 2026"
        lines={[
          "Update temperature to show as correct if within 2°C of the mystery country's temperature.",
          "Add 'Hard mode' to share text if playing in hard mode.",
          "Remove Santa hat.",
        ]}
      />
      <Update
        date="Dec 18, 2026"
        lines={[
          "Added Mediavine as an advertising partner.",
          "Updated Privacy Policy to include more details about Mediavine.",
        ]}
      />
      <Update
        date="Dec 9, 2026"
        lines={[
          "Add santa hat!",
        ]}
      />
      <Update
        date="Dec 1, 2026"
        lines={[
          "Add x or ✓ indicators to cells to assist colourblind users.",
        ]}
      />
      <Update
        date="Sep 28, 2026"
        lines={[
          "Fixed bug where country wouldn't submit on hitting Enter button.",
          "Removed the old Geodle link, as very few people visit it. The old website is still available for anyone that prefers it.",
        ]}
      />
      <Update
        date="Sep 5, 2026"
        lines={[
          "We are addings ads to Geodle to support development and keep it free for everyone. We are looking into creating an ad-free version for supporters."
        ]}
      />
      <Update
        date="Sep 2, 2026"
        lines={[
          "Updated table colours to suit red-green colourblindness.",
          "Added link for old Geodle for people who prefer the old design.",
          "Added population hint to country search.",
        ]}
      />
      <Update
        date="Sep 1, 2026"
        lines={[
          "Launch of the new Geodle design! I hope you enjoy it :) Please email me any feedback or bugs."
        ]}
      />
    </StaticPage>
  );
}

function Update({ date, lines }: { date: string, lines: string[] }) {
  return (
    <>
      <Text size="lg" fw={700}>
        {date}
      </Text>
      <Text component='div'>
        <ul>
          {lines.map((line) =>
            <li dangerouslySetInnerHTML={{ __html: line }}/>
          )}
        </ul>
      </Text>
    </>
  );
}
