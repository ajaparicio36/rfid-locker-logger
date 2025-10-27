use sha2::{Sha256, Digest};
use hex;

/// Hash RFID using SHA-256
pub fn hash_rfid(rfid: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(rfid.as_bytes());
    let result = hasher.finalize();
    hex::encode(result)
}

/// Verify RFID against hash
pub fn verify_rfid(rfid: &str, hash: &str) -> bool {
    hash_rfid(rfid) == hash
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_hash_rfid() {
        let rfid = "1234567890";
        let hash = hash_rfid(rfid);
        assert_eq!(hash.len(), 64); // SHA-256 produces 64 hex characters
        assert_eq!(hash, hash_rfid(rfid)); // Same input produces same hash
    }

    #[test]
    fn test_verify_rfid() {
        let rfid = "1234567890";
        let hash = hash_rfid(rfid);
        assert!(verify_rfid(rfid, &hash));
        assert!(!verify_rfid("0987654321", &hash));
    }
}
