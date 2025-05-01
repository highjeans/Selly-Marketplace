package bham.team.team15.services;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.spring6.SpringTemplateEngine;
import org.thymeleaf.context.Context;

import java.nio.charset.StandardCharsets;

@Service
public class MailService {
    private final Logger LOG = LoggerFactory.getLogger(MailService.class);
    private final JavaMailSender emailSender;
    private final SpringTemplateEngine templateEngine;

    @Value("${mail.from}")
    private String FROM;

    @Value("${url}")
    private String URL;

    public MailService(JavaMailSender emailSender, SpringTemplateEngine templateEngine) {
        this.emailSender = emailSender;
        this.templateEngine = templateEngine;
    }

    @Async
    public void sendEmail(String to, String subject, String content, boolean isMultipart, boolean isHtml) {
        this.sendEmailSync(to, subject, content, isMultipart, isHtml);
    }

    private void sendEmailSync(String to, String subject, String content, boolean isMultipart, boolean isHtml) {
        MimeMessage mimeMessage = emailSender.createMimeMessage();
        try {
            MimeMessageHelper message = new MimeMessageHelper(mimeMessage, isMultipart, StandardCharsets.UTF_8.name());
            message.setTo(to);
            message.setFrom(FROM);
            message.setSubject(subject);
            message.setText(content, isHtml);
            emailSender.send(mimeMessage);
        } catch (MailException | MessagingException e) {
            LOG.warn("Email could not be sent to user '{}' from '{}'", to, FROM, e);
        }
    }

    @Async
    public void sendEmailFromTemplate(String name, String email, String activationKey, String templateName, String titleKey) {
        this.sendEmailFromTemplateSync(name, email, activationKey, templateName, titleKey);
    }

    private void sendEmailFromTemplateSync(String name, String email, String activationKey, String templateName, String subject) {
        Context context = new Context();
        context.setVariable("baseUrl", URL);
        context.setVariable("name", name);
        context.setVariable("activationKey", activationKey);
        context.setVariable("title", subject);
        String content = templateEngine.process(templateName, context);
        System.out.println(content);
        this.sendEmailSync(email, subject, content, false, true);
    }

    @Async
    public void sendActivationEmail(String name, String email, String activationKey) {
        this.sendEmailFromTemplateSync(name, email, activationKey, "activationEmail", "Account Activation (Selly Marketplace)");
    }

    @Async
    public void sendPasswordResetMail(String name, String email, String activationKey) {
        this.sendEmailFromTemplateSync(name, email, activationKey, "resetPasswordEmail", "Password Reset (Selly Marketplace)");
    }
}
