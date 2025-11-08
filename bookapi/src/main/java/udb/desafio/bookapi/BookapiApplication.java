package udb.desafio.bookapi;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import udb.desafio.bookapi.service.AuthService;

@SpringBootApplication
public class BookapiApplication {

    public static void main(String[] args) {
        SpringApplication.run(BookapiApplication.class, args);
    }

    @Bean
    public CommandLineRunner dataLoader(AuthService authService) {
        return args -> authService.createDefaultUserIfNotExists();
    }
}
