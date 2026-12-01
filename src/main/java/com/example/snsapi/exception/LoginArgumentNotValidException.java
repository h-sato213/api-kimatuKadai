package com.example.snsapi.exception;

public class LoginArgumentNotValidException extends RuntimeException {
    public LoginArgumentNotValidException(String message) {
        super(message);
    }
}
