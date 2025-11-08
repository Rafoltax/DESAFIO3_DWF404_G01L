package udb.desafio.bookapi.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import udb.desafio.bookapi.DTO.AuthRequest;
import udb.desafio.bookapi.DTO.AuthResponse;
import udb.desafio.bookapi.model.user;
import udb.desafio.bookapi.repository.UserRepository;
import udb.desafio.bookapi.security.JwtUtil;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public AuthResponse authenticate(AuthRequest req) {
        user user = userRepository.findByUsername(req.getUsername())
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        String token = jwtUtil.generateToken(user.getUsername(), user.getRole());
        return new AuthResponse(token);
    }
    // Helper: create initial user (can be called from a CommandLineRunner)
    public void createDefaultUserIfNotExists() {
        if (!userRepository.existsByUsername("admin")) {
            user u = new user();
            u.setUsername("admin");
            u.setPassword(passwordEncoder.encode("admin123"));
            u.setRole("ROLE_ADMIN");
            userRepository.save(u);
        }
        if (!userRepository.existsByUsername("rafael")) {
            user u = new user();
            u.setUsername("rafael");
            u.setPassword(passwordEncoder.encode("udb"));
            u.setRole("ROLE_ADMIN");
            userRepository.save(u);
        }
        if (!userRepository.existsByUsername("user")) {
            user u = new user();
            u.setUsername("user");
            u.setPassword(passwordEncoder.encode("user123"));
            u.setRole("ROLE_USER");
            userRepository.save(u);
        }
        if (!userRepository.existsByUsername("aimee")) {
            user u = new user();
            u.setUsername("aimee");
            u.setPassword(passwordEncoder.encode("rose"));
            u.setRole("ROLE_USER");
            userRepository.save(u);
        }
    }
}
