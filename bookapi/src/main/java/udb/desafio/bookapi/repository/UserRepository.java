package udb.desafio.bookapi.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import udb.desafio.bookapi.model.user;
import java.util.Optional;

public interface UserRepository extends JpaRepository<user, Long> {
    Optional<user> findByUsername(String username);
    boolean existsByUsername(String username);
}
