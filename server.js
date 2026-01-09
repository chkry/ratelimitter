const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());

const config = {
  policies: [
    { name: "per_second", max: 5, window: 1000 },
    { name: "per_minute", max: 100, window: 60000 }
  ]
};

class PolicyChecker {
    constructor(name, max, window) {
        this.name = name;
        this.max = max;
        this.window = window;
        this.logs = new Map();
    }

    check(userId, now) {
        if (!this.logs.has(userId)) {
            this.logs.set(userId, []);
        }

        const requests = this.logs.get(userId);
        const cutoff = now - this.window;
        const recent = requests.filter(t => t > cutoff);

        if (recent.length >= this.max) {
            const retry = recent[0] + this.window - now;
            return {
                allowed: false,
                reason: "rate limit exceeded",
                retryAfter: Math.max(retry, 0)
            };
        }

        recent.push(now);
        this.logs.set(userId, recent);
        return { allowed: true };
    }
}

class RateLimiter {
    constructor() {
        this.policies = new Map(); 
    }

    addPolicies(endpoint, configs) {
        const checkers = configs.map(cfg => 
            new PolicyChecker(cfg.name, cfg.max, cfg.window)
        );
        this.policies.set(endpoint, checkers);
    }

    check(userId, endpoint, now) {
        const policies = this.policies.get(endpoint);
        if (!policies) return { allowed: true };

        for (const policy of policies) {
            const result = policy.check(userId, now);
            if (!result.allowed) return result;
        }
        return { allowed: true };
    }
}

const limiter = new RateLimiter();
limiter.addPolicies('/api/data', config.policies);

const rateLimit = (req, res, next) => {
    const result = limiter.check(req.ip, req.path, Date.now());

    if (result.allowed) {
        next();
    } else {
        res.status(429).json({
            error: result.reason,
            retryAfter: result.retryAfter
        });
    }
};

app.get('/api/data', rateLimit, (req, res) => {
    res.json({ message: "ok" });
});

app.listen(3000, () => console.log('Server running on port 3000'));