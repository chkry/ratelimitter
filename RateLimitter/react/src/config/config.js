export const config = {
  // Rate limiting policies - all policies must pass for request to succeed
  policies: [
    {
      name: "Per Second Limit",
      maxRequests: 5,
      windowMs: 1000  // 1 second
    },
    {
      name: "Per Minute Limit", 
      maxRequests: 100,
      windowMs: 60000  // 1 minute
    }
  ]
}
