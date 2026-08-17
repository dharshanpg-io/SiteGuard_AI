import time
import logging

logger = logging.getLogger("siteguard.vision.compliance")

class ComplianceEngine:
    def __init__(self, cooldown_seconds: int = 10, req_helmet: bool = True, req_vest: bool = True, req_boots: bool = True):
        self.cooldown_seconds = cooldown_seconds
        self.req_helmet = req_helmet
        self.req_vest = req_vest
        self.req_boots = req_boots
        self.last_alert_time = {} # worker_id -> timestamp

    def update_settings(self, cooldown_seconds: int = None, req_helmet: bool = None, req_vest: bool = None, req_boots: bool = None):
        if cooldown_seconds is not None:
            self.cooldown_seconds = cooldown_seconds
        if req_helmet is not None:
            self.req_helmet = req_helmet
        if req_vest is not None:
            self.req_vest = req_vest
        if req_boots is not None:
            self.req_boots = req_boots

    def evaluate_worker(self, worker_id: str, ppe_status: dict):
        """
        ppe_status: { 'helmet': bool, 'vest': bool, 'boots': bool }
        Returns tuple: (is_compliant: bool, violation_type: str or None, should_trigger_alert: bool)
        """
        missing = []
        if self.req_helmet and not ppe_status.get("helmet", False):
            missing.append("Helmet")
        if self.req_vest and not ppe_status.get("vest", False):
            missing.append("Vest")
        if self.req_boots and not ppe_status.get("boots", False):
            missing.append("Boots")

        if len(missing) == 0:
            return True, None, False

        # Determine violation type classification
        if len(missing) > 1:
            v_type = f"MISSING_{'_AND_'.join([m.upper() for m in missing])}"
            if len(missing) >= 2:
                v_type = "MULTIPLE_VIOLATIONS"
        else:
            v_type = f"MISSING_{missing[0].upper()}"

        # Cooldown check
        now = time.time()
        last_alert = self.last_alert_time.get(worker_id, 0)
        should_alert = False

        if (now - last_alert) >= self.cooldown_seconds:
            self.last_alert_time[worker_id] = now
            should_alert = True

        return False, v_type, should_alert
