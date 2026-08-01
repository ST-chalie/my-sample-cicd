package com.example.sample.user;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDateTime;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

@ExtendWith(MockitoExtension.class)
class UserControllerTest {

    @Mock
    private UserService userService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(new UserController(userService)).build();
    }

    @Test
    void createReturnsCreatedUserAsJson() throws Exception {
        when(userService.create(any(CreateUserRequest.class))).thenReturn(
                new UserResponse(
                        10L,
                        "Taro Yamada",
                        29,
                        "090-1234-5678",
                        "19960810",
                        LocalDateTime.of(2026, 8, 1, 12, 0),
                        LocalDateTime.of(2026, 8, 1, 12, 0)));

        mockMvc.perform(post("/api/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Taro Yamada",
                                  "age": 29,
                                  "phoneNumber": "090-1234-5678",
                                  "birthDate": "19960810"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(10))
                .andExpect(jsonPath("$.name").value("Taro Yamada"))
                .andExpect(jsonPath("$.age").value(29))
                .andExpect(jsonPath("$.phoneNumber").value("090-1234-5678"))
                .andExpect(jsonPath("$.birthDate").value("19960810"));
    }
}
