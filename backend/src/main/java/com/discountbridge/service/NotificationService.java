package com.discountbridge.service;

import com.discountbridge.dto.response.NotificationDto;
import com.discountbridge.entity.Notification;
import com.discountbridge.entity.User;
import com.discountbridge.exception.ResourceNotFoundException;
import com.discountbridge.exception.UnauthorizedException;
import com.discountbridge.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public NotificationDto createAndDispatch(
            User user,
            String type,
            String title,
            String message,
            String referenceId,
            String referenceType
    ) {
        Notification saved = notificationRepository.save(Notification.builder()
                .user(user)
                .type(type)
                .title(title)
                .message(message)
                .referenceId(referenceId)
                .referenceType(referenceType)
                .read(false)
                .build());

        NotificationDto dto = toDto(saved);
        try {
            messagingTemplate.convertAndSendToUser(
                    user.getId(),
                    "/queue/notifications",
                    dto
            );
        } catch (Exception ex) {
            // Real-time push must never break core transaction persistence
            log.debug("WebSocket notification dispatch skipped for user {}: {}", user.getId(), ex.getMessage());
        }
        return dto;
    }

    @Transactional(readOnly = true)
    public Page<NotificationDto> getUserNotifications(String userId, Pageable pageable) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(this::toDto);
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(String userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public NotificationDto markAsRead(String userId, String notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found."));
        if (!notification.getUser().getId().equals(userId)) {
            throw new UnauthorizedException("You do not have permission to modify this notification.");
        }
        notification.setRead(true);
        return toDto(notificationRepository.save(notification));
    }

    @Transactional
    public int markAllAsRead(String userId) {
        return notificationRepository.markAllReadByUserId(userId);
    }

    private NotificationDto toDto(Notification n) {
        return NotificationDto.builder()
                .id(n.getId())
                .userId(n.getUser().getId())
                .type(n.getType())
                .title(n.getTitle())
                .message(n.getMessage())
                .read(n.isRead())
                .referenceId(n.getReferenceId())
                .referenceType(n.getReferenceType())
                .createdAt(n.getCreatedAt().toString())
                .build();
    }
}
