package com.recruitment.user;

import com.recruitment.auth.RegisterRequest;
import com.recruitment.common.BadRequestException;
import com.recruitment.common.ConflictException;
import com.recruitment.common.PageResponse;
import com.recruitment.common.ResourceNotFoundException;
import java.util.Locale;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public UserResponse getProfile(Long id) {
        return UserResponse.from(findById(id));
    }

    @Transactional
    public UserResponse updateProfile(Long id, UpdateProfileRequest request) {
        User user = findById(id);
        user.setFullName(request.fullName().trim());
        return UserResponse.from(user);
    }

    public PageResponse<UserResponse> listUsers(Pageable pageable) {
        return PageResponse.from(userRepository.findAll(pageable).map(UserResponse::from));
    }

    /** Creates a user with any role. Callers decide which roles they are willing to allow. */
    @Transactional
    public User createUser(RegisterRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("An account with this email already exists");
        }
        User user = new User(
                request.fullName().trim(), email, passwordEncoder.encode(request.password()), request.role());
        return userRepository.save(user);
    }

    @Transactional
    public UserResponse adminUpdate(Long adminId, Long id, AdminUpdateUserRequest request) {
        User user = findById(id);
        boolean demotesOrDisablesSelf = adminId.equals(id) && (request.role() != Role.ADMIN || !request.enabled());
        if (demotesOrDisablesSelf) {
            throw new BadRequestException("You cannot remove your own admin access or disable your own account");
        }
        user.setFullName(request.fullName().trim());
        user.setRole(request.role());
        user.setEnabled(request.enabled());
        return UserResponse.from(user);
    }

    @Transactional
    public void delete(Long adminId, Long id) {
        if (adminId.equals(id)) {
            throw new BadRequestException("You cannot delete your own account");
        }
        if (!userRepository.existsById(id)) {
            throw new ResourceNotFoundException("User " + id + " not found");
        }
        // Jobs and applications owned by the user are removed by the database (ON DELETE CASCADE).
        userRepository.deleteById(id);
    }

    private User findById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User " + id + " not found"));
    }
}
