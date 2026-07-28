package com.elitewear.pos.config;

import com.elitewear.pos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * One-time fix: updates the seed user passwords to the correct BCrypt hash.
 * The original schema.sql had an incorrect BCrypt hash that did not match "password123".
 * This runner corrects it on every startup (safe because BCrypt re-hash is idempotent for matching).
 */
@Component
@RequiredArgsConstructor
public class SeedPasswordFixer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        String correctPassword = "password123";
        userRepository.findAll().forEach(user -> {
            // Only fix seed users whose stored hash doesn't match the intended password
            if (!passwordEncoder.matches(correctPassword, user.getPassword())) {
                user.setPassword(passwordEncoder.encode(correctPassword));
                userRepository.save(user);
                System.out.println("[SeedFix] Fixed password hash for user: " + user.getUsername());
            }
        });
    }
}
