import { Modal, Button } from 'react-bootstrap'

const ConfirmModal = ({
  show, onHide, onConfirm,
  title = 'Xác nhận',
  message = 'Bạn có chắc chắn muốn thực hiện hành động này?',
  confirmLabel = 'Xác nhận',
  variant = 'danger',
  loading = false,
}) => (
  <Modal show={show} onHide={onHide} centered size="sm">
    <Modal.Header closeButton>
      <Modal.Title className="fs-5">{title}</Modal.Title>
    </Modal.Header>
    <Modal.Body>{message}</Modal.Body>
    <Modal.Footer>
      <Button variant="light" onClick={onHide} disabled={loading}>Hủy</Button>
      <Button variant={variant} onClick={onConfirm} disabled={loading}>
        {loading ? 'Đang xử lý...' : confirmLabel}
      </Button>
    </Modal.Footer>
  </Modal>
)

export default ConfirmModal