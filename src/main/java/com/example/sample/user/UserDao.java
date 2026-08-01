package com.example.sample.user;

import java.util.List;
import java.util.Optional;

import org.seasar.doma.Dao;
import org.seasar.doma.Insert;
import org.seasar.doma.Select;
import org.seasar.doma.boot.ConfigAutowireable;

@Dao
@ConfigAutowireable
public interface UserDao {

    @Insert
    int insert(User user);

    @Select
    List<User> selectAll();

    @Select
    Optional<User> selectById(Long id);
}
