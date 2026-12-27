package com.ansaritech.parcelx_spring_boot_backend.exception;

import java.time.Instant;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {
   @ExceptionHandler({ParcelNotFoundException.class})
   public ResponseEntity handleNotFound(ParcelNotFoundException exception) {
      return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("timestamp", Instant.now(), "status", HttpStatus.NOT_FOUND.value(), "error", "Not Found", "message", exception.getMessage()));
   }

   @ExceptionHandler({MethodArgumentNotValidException.class})
   public ResponseEntity handleValidation(MethodArgumentNotValidException exception) {
      Map<String, String> errors = (Map)exception.getBindingResult().getFieldErrors().stream().collect(Collectors.toMap((error) -> error.getField(), (error) -> error.getDefaultMessage(), (first, ignored) -> first));
      return ResponseEntity.badRequest().body(Map.of("timestamp", Instant.now(), "status", HttpStatus.BAD_REQUEST.value(), "error", "Bad Request", "message", "Request validation failed", "fieldErrors", errors));
   }
}
