package vn.tripmate.ai;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.account.AccountService;

import java.security.Principal;

@RestController
@RequestMapping("/api/ai")
public class AiPlannerController {
    private final AiPlannerService ai;
    private final AccountService accounts;

    public AiPlannerController(AiPlannerService ai, AccountService accounts) {
        this.ai = ai;
        this.accounts = accounts;
    }

    @PostMapping("/suggest")
    public AiSuggestResponse suggest(Principal p, @Valid @RequestBody AiSuggestRequest req) {
        Long ownerId = accounts.getByEmail(p.getName()).getId();
        return ai.suggest(ownerId, req);
    }
}
