package bham.team.team15.services;

import bham.team.team15.controllers.AdminRouteController;
import bham.team.team15.repositories.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.validation.annotation.Validated;

@Service
@Validated
public class AdminService {
    private final UserRepository userRepository;
    private final Logger logger = LoggerFactory.getLogger(AdminService.class);

    public AdminService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public Page<AdminRouteController.AdminUserDTO> getAllUsers(Pageable pageable) {
        return userRepository.findAllUsers(pageable);
    }
}
