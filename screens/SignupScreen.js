import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, Image } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { database, ref, set, get } from '../firebaseConfig';
import { child } from 'firebase/database';

import CryptoJS from 'crypto-js';  // Import CryptoJS

export default function SignupScreen({ navigation }) {
  const [email, setEmail] = useState('');
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  

   const handleSignup = () => {
    // Định nghĩa hàm cleanText
    function cleanText(text) {
      return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, '') // bỏ dấu tiếng Việt
    }
    if (!email || !password || !confirmPassword) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }


    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Lỗi', 'Email không hợp lệ');
      return;
    }
    // ✅ Kiểm tra mật khẩu không chứa phần tên email (ngay sau khi kiểm tra định dạng email)
    const emailUsername = cleanText(email.split('@')[0]);
    const passwordClean = cleanText(password);

    const parts = emailUsername.match(/[a-z]+|\d+/g) || [];

    for (const part of parts) {
      if (part.length >= 3 && passwordClean.includes(part)) {
        Alert.alert('Lỗi', 'Mật khẩu không được chứa phần của tên email');
        return;
      }
    }

    // ✅ Tách riêng bước kiểm tra email tồn tại
    const encodedEmail = email.replace(/\./g, '_');
    const dbRef = ref(database);

    get(child(dbRef, `users/${encodedEmail}`))
      .then((snapshot) => {
        if (snapshot.exists()) {
          Alert.alert('Lỗi', 'Email đã được đăng ký');
          return;
        }

        // ✅ Đã chắc chắn email hợp lệ và chưa tồn tại → kiểm tra mật khẩu
        if (password.length < 6) {
          Alert.alert('Lỗi', 'Mật khẩu phải có ít nhất 6 ký tự');
          return;
        }
        if (password !== confirmPassword) {
          Alert.alert('Lỗi', 'Mật khẩu và mật khẩu xác nhận không trùng khớp');
          return;
        }

        if (!/[A-Z]/.test(password)) {
          Alert.alert('Lỗi', 'Mật khẩu phải chứa ít nhất một chữ cái viết hoa');
          return;
        }

        if (!/[a-z]/.test(password)) {
          Alert.alert('Lỗi', 'Mật khẩu phải chứa ít nhất một chữ cái thường');
          return;
        }

        if (!/[0-9]/.test(password)) {
          Alert.alert('Lỗi', 'Mật khẩu phải chứa ít nhất một chữ số');
          return;
        }

        if (!/[^A-Za-z0-9]/.test(password)) {
          Alert.alert('Lỗi', 'Mật khẩu phải chứa ít nhất một ký tự đặc biệt');
          return;
        }
        // ✅ Tạo tài khoản
        const hashedPassword = CryptoJS.MD5(password).toString();

        set(ref(database, 'users/' + encodedEmail), {
          email: email,
          password: hashedPassword,
        })
          .then(() => {
            Alert.alert('Đăng ký thành công!');
            setEmail('');
            setPassword('');
            setConfirmPassword('');
            navigation.navigate('LoginScreen');
          })
          .catch((error) => {
            Alert.alert('Lỗi', 'Có lỗi xảy ra khi đăng ký');
            console.error(error);
          });
      })
      .catch((error) => {
        Alert.alert('Lỗi', 'Không thể kiểm tra người dùng');
        console.error(error);
      });
  };


  return (
    <View style={styles.container}>
      {/* Hình ảnh ở trên tiêu đề */}
      <Image 
        source={require('../assets/meo.jpg')} 
        style={styles.image}
      />
      <Text style={styles.title}>Đăng ký tài khoản</Text>

      {/* Nhập email */}
      <View style={styles.inputContainer}>
        <Icon name="envelope" size={20} color="#808080" style={styles.icon} />
        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          keyboardType="email-address"
        />
      </View>

      {/* Nhập mật khẩu */}
      <View style={styles.passwordContainer}>
        <Icon name="key" size={20} color="#808080" style={styles.icon} />
        <TextInput
          placeholder="Mật khẩu"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          style={styles.input}
        />
        <TouchableOpacity
          style={styles.eyeIcon}
          onPress={() => setShowPassword(!showPassword)}
        >
          <Icon name={showPassword ? 'eye-slash' : 'eye'} size={20} color="#808080" />
        </TouchableOpacity>
      </View>

      {/* Nhập xác nhận mật khẩu */}
      <View style={styles.passwordContainer}>
        <Icon name="key" size={20} color="#808080" style={styles.icon} />
        <TextInput
          placeholder="Xác nhận mật khẩu"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry={!showConfirmPassword}
          style={styles.input}
        />
        <TouchableOpacity
          style={styles.eyeIcon}
          onPress={() => setShowConfirmPassword(!showConfirmPassword)}
        >
          <Icon name={showConfirmPassword ? 'eye-slash' : 'eye'} size={20} color="#808080" />
        </TouchableOpacity>
      </View>

      {/* Nút đăng ký */}
      <TouchableOpacity style={styles.button} onPress={handleSignup}>
        <Text style={styles.buttonText}>Đăng ký</Text>
      </TouchableOpacity>

      {/* Chuyển sang màn hình đăng nhập */}
      <TouchableOpacity onPress={() => navigation.navigate('LoginScreen')}>
        <Text style={styles.loginText}>
          Đã có tài khoản? <Text style={{ color: '#007BFF' }}>Đăng nhập</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 16,
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    height: 50,
    paddingHorizontal: 12,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    backgroundColor: '#fff',
  },
  eyeIcon: {
    position: 'absolute',
    right: 10,
    padding: 10,
  },
  icon: {
    marginLeft: 10,
  },
  button: {
    width: '100%',
    paddingVertical: 14,
    backgroundColor: '#007BFF',
    borderRadius: 6,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  image: {
    width: 100,
    height: 100,
    marginBottom: 20,
  },
  loginText: {
    marginTop: 15,
    fontSize: 14,
    color: '#333',
  },
}); 