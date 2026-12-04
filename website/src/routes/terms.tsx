import { createFileRoute } from "@tanstack/react-router";
import { DocumentPage } from "~/components/SiteChrome";
import { seo } from "~/utils/seo";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: seo({
      title: "Terms of use — DontSleep",
      description: "The terms for using DontSleep, a free macOS menu bar app.",
      path: "/terms",
    }),
  }),
  component: Terms,
});

function Terms() {
  return (
    <DocumentPage title="Terms of use" updated="December 4, 2026">
      <p>
        <strong>In short:</strong> DontSleep is free software you can use however you like, but we can’t be
        held responsible if something goes wrong. We’ve done our best to make it safe and reliable, but as
        with any software, use it at your own risk.
      </p>

      <h2>Agreement to Terms</h2>
      <p>By downloading, installing, or using DontSleep, you agree to be bound by these Terms of Use. If you do not agree to these terms, please do not use the application.</p>

      <h2>License</h2>
      <p>DontSleep is free and open source software, released under the <a href="https://github.com/silverbullet-apps/dont-sleep/blob/main/LICENSE">MIT License</a>. Among other things, you may:</p>
      <ul>
        <li>Use the application for any lawful purpose</li>
        <li>Install the application on as many devices as you like</li>
        <li>View, study and modify the source code</li>
        <li>Distribute the application or your modifications, as long as the license notice is kept</li>
      </ul>

      <h2>Acceptable Use</h2>
      <p>You agree to use DontSleep responsibly and in accordance with applicable laws. You agree NOT to:</p>
      <ul>
        <li>Use the application for any illegal or unauthorized purpose</li>
        <li>Modify the application to harm, damage, or compromise computer systems</li>
        <li>Remove or alter any copyright, trademark, or other proprietary notices</li>
        <li>Redistribute the application under a different name without proper attribution</li>
      </ul>

      <h2>Disclaimer of Warranties</h2>
      <p>DontSleep is provided "AS IS" and "AS AVAILABLE" without warranties of any kind, either express or implied, including but not limited to:</p>
      <ul>
        <li>Warranties of merchantability or fitness for a particular purpose</li>
        <li>Warranties that the application will be error-free or uninterrupted</li>
        <li>Warranties that the application will meet your specific requirements</li>
      </ul>
      <p>You use DontSleep at your own risk. While we strive to provide a quality product, we cannot guarantee it will work perfectly in all situations.</p>

      <h2>Limitation of Liability</h2>
      <p>To the maximum extent permitted by law, the developers and contributors of DontSleep shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, or any loss of data, use, goodwill, or other intangible losses resulting from:</p>
      <ul>
        <li>Your use or inability to use the application</li>
        <li>Any unauthorized access to or use of our servers</li>
        <li>Any bugs, viruses, or other harmful code that may be transmitted</li>
        <li>Any errors or omissions in the application</li>
      </ul>

      <h2>System Requirements and Compatibility</h2>
      <p>DontSleep is designed for macOS. We make reasonable efforts to ensure compatibility with supported macOS versions, but we do not guarantee the application will work on all systems or configurations. It is your responsibility to ensure your system meets the necessary requirements.</p>

      <h2>Updates and Modifications</h2>
      <p>We may update DontSleep from time to time to add features, fix bugs, or improve performance. Updates are provided at our discretion and without obligation. We reserve the right to modify or discontinue the application at any time without notice.</p>

      <h2>Open Source</h2>
      <p>DontSleep is licensed under the MIT License, available in the application's GitHub repository. In the event of any conflict between these Terms of Use and the open source license, the open source license shall prevail with respect to the source code.</p>

      <h2>Indemnification</h2>
      <p>You agree to indemnify and hold harmless the developers and contributors of DontSleep from any claims, damages, losses, liabilities, and expenses (including legal fees) arising from your use of the application or violation of these terms.</p>

      <h2>Changes to Terms</h2>
      <p>We reserve the right to modify these Terms of Use at any time. Changes will be posted on this page with an updated revision date. Your continued use of DontSleep after any changes constitutes acceptance of the new terms.</p>

      <h2>Governing Law</h2>
      <p>These Terms of Use shall be governed by and construed in accordance with applicable laws, without regard to conflict of law provisions.</p>

      <h2>Contact Information</h2>
      <p>If you have questions about these Terms of Use, please open an issue on our GitHub repository or contact us through our website.</p>
    </DocumentPage>
  );
}
