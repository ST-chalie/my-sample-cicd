package com.example.sample.user;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class UserService {

    private final UserDao userDao;

    public UserService(UserDao userDao) {
        this.userDao = userDao;
    }

    @Transactional
    public UserResponse create(CreateUserRequest request) {
        var user = new User(null, request.name(), request.email(), LocalDateTime.now());
        int insertedRows = userDao.insert(user);
        if (insertedRows != 1) {
            throw new IllegalStateException("User could not be inserted");
        }
        return UserResponse.from(user);
    }

    public List<UserResponse> findAll() {
        return userDao.selectAll().stream()
                .map(UserResponse::from)
                .toList();
    }
}
