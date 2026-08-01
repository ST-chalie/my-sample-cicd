package com.example.sample.user;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class UserService {

    private final UserDao userDao;

    public UserService(UserDao userDao) {
        this.userDao = userDao;
    }

    @Transactional
    public UserResponse create(CreateUserRequest request) {
        var user = new User(
                null,
                request.name(),
                request.age(),
                request.phoneNumber(),
                parseBirthDate(request.birthDate()),
                null,
                null);
        int insertedRows = userDao.insert(user);
        if (insertedRows != 1) {
            throw new IllegalStateException("User could not be inserted");
        }
        return userDao.selectById(user.getId())
                .map(UserResponse::from)
                .orElseThrow(() -> new IllegalStateException("Inserted user could not be found"));
    }

    public List<UserResponse> findAll() {
        return userDao.selectAll().stream()
                .map(UserResponse::from)
                .toList();
    }

    private LocalDate parseBirthDate(String birthDate) {
        try {
            return LocalDate.parse(birthDate, DateTimeFormatter.BASIC_ISO_DATE);
        } catch (DateTimeParseException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "birthDate must be a valid date in YYYYMMDD format",
                    exception);
        }
    }
}
