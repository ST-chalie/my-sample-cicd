package com.example.sample.user;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserDao userDao;

    @InjectMocks
    private UserService userService;

    @Test
    void createInsertsUserAndReturnsGeneratedId() {
        doAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setId(10L);
            return 1;
        }).when(userDao).insert(any(User.class));

        var response = userService.create(new CreateUserRequest("Taro Yamada", "taro@example.com"));

        assertThat(response.id()).isEqualTo(10L);
        assertThat(response.name()).isEqualTo("Taro Yamada");
        assertThat(response.email()).isEqualTo("taro@example.com");
        assertThat(response.createdAt()).isNotNull();
    }

    @Test
    void findAllMapsEntitiesToResponses() {
        var createdAt = LocalDateTime.of(2026, 8, 1, 12, 0);
        when(userDao.selectAll()).thenReturn(List.of(
                new User(1L, "Sample User", "sample@example.com", createdAt)));

        var responses = userService.findAll();

        assertThat(responses).containsExactly(
                new UserResponse(1L, "Sample User", "sample@example.com", createdAt));
    }
}
