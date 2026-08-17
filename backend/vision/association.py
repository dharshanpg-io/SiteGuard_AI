def bbox_overlap_ratio(box_a, box_b):
    """
    Computes ratio of box_a contained within box_b
    """
    ax1, ay1, ax2, ay2 = box_a
    bx1, by1, bx2, by2 = box_b

    inter_x1 = max(ax1, bx1)
    inter_y1 = max(ay1, by1)
    inter_x2 = min(ax2, bx2)
    inter_y2 = min(ay2, by2)

    if inter_x2 <= inter_x1 or inter_y2 <= inter_y1:
        return 0.0

    inter_area = (inter_x2 - inter_x1) * (inter_y2 - inter_y1)
    area_a = (ax2 - ax1) * (ay2 - ay1)
    
    if area_a <= 0:
        return 0.0
        
    return inter_area / float(area_a)

class WorkerPPEAssociation:
    @staticmethod
    def associate(workers_dict, ppe_detections):
        """
        workers_dict: dict of {worker_id: [x1, y1, x2, y2]}
        ppe_detections: list of Detection objects (class_name in ['helmet', 'safety_vest', 'safety_boot'])
        
        Returns dict of worker_id -> {
           'bbox': [x1, y1, x2, y2],
           'helmet': bool,
           'vest': bool,
           'boots': bool,
           'helmet_box': [...],
           'vest_box': [...],
           'boots_box': [...]
        }
        """
        results = {}

        for worker_id, w_bbox in workers_dict.items():
            wx1, wy1, wx2, wy2 = w_bbox
            w_h = max(1, wy2 - wy1)

            # Spatial regions of the worker
            head_region = [wx1, wy1, wx2, wy1 + int(w_h * 0.35)]
            torso_region = [wx1, wy1 + int(w_h * 0.20), wx2, wy1 + int(w_h * 0.75)]
            feet_region = [wx1, wy1 + int(w_h * 0.65), wx2, wy2]

            has_helmet = False
            has_vest = False
            has_boots = False
            helmet_box = None
            vest_box = None
            boots_box = None

            for ppe in ppe_detections:
                p_bbox = ppe.bbox
                c_name = ppe.class_name

                if c_name == "helmet":
                    if bbox_overlap_ratio(p_bbox, head_region) > 0.20 or bbox_overlap_ratio(p_bbox, w_bbox) > 0.30:
                        has_helmet = True
                        helmet_box = p_bbox
                elif c_name == "safety_vest":
                    if bbox_overlap_ratio(p_bbox, torso_region) > 0.20 or bbox_overlap_ratio(p_bbox, w_bbox) > 0.30:
                        has_vest = True
                        vest_box = p_bbox
                elif c_name == "safety_boot":
                    if bbox_overlap_ratio(p_bbox, feet_region) > 0.20 or bbox_overlap_ratio(p_bbox, w_bbox) > 0.30:
                        has_boots = True
                        boots_box = p_bbox

            results[worker_id] = {
                "bbox": w_bbox,
                "helmet": has_helmet,
                "vest": has_vest,
                "boots": has_boots,
                "helmet_box": helmet_box,
                "vest_box": vest_box,
                "boots_box": boots_box
            }

        return results
