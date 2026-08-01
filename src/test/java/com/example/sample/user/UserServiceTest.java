package com.example.sample.user;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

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
        var registeredAt = LocalDateTime.of(2026, 8, 1, 12, 0);
        when(userDao.selectById(10L)).thenReturn(Optional.of(
                new User(
                        10L,
                        "Taro Yamada",
                        29,
                        "090-1234-5678",
                        LocalDate.of(1996, 8, 10),
                        registeredAt,
                        registeredAt)));

        var response = userService.create(
                new CreateUserRequest("Taro Yamada", 29, "090-1234-5678", "19960810"));

        assertThat(response.id()).isEqualTo(10L);
        assertThat(response.name()).isEqualTo("Taro Yamada");
        assertThat(response.age()).isEqualTo(29);
        assertThat(response.phoneNumber()).isEqualTo("090-1234-5678");
        assertThat(response.birthDate()).isEqualTo("19960810");
        assertThat(response.registeredAt()).isEqualTo(registeredAt);
        assertThat(response.updatedAt()).isEqualTo(registeredAt);
    }

    @Test
    void findAllMapsEntitiesToResponses() {
        var createdAt = LocalDateTime.of(2026, 8, 1, 12, 0);
        when(userDao.selectAll()).thenReturn(List.of(
                new User(
                        1L,
                        "Sample User",
                        29,
                        "090-1234-5678",
                        LocalDate.of(1996, 8, 10),
                        createdAt,
                        createdAt)));

        var responses = userService.findAll();

        assertThat(responses).containsExactly(
                new UserResponse(
                        1L,
                        "Sample User",
                        29,
                        "090-1234-5678",
                        "19960810",
                        createdAt,
                        createdAt));
    }
}
