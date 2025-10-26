import Toast from "react-native-toast-message"

export function showErrorToast(message: string) {
  Toast.show({ type: "error", text1: message })
}

export default Toast


