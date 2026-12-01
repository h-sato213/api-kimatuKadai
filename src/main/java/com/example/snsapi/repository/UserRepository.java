package com.example.snsapi.repository;

import com.example.snsapi.dto.User;
import com.example.snsapi.mapper.UserMapper;
import org.springframework.stereotype.Repository;

@Repository
public class UserRepository {

    private final UserMapper userMapper;

    public UserRepository(UserMapper userMapper) {
        this.userMapper = userMapper;
    }

    public User selectUserByUsername(String username) {
        return userMapper.selectUserByUsername(username);
    }

    public void insertUser(String username, String password) {
        userMapper.insertUser(username, password);
    }
}
