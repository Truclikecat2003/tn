import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, Image } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { database } from '../firebaseConfig';
import { ref, get, update } from 'firebase/database'; // ✅ sửa lại import đúng thư viện gốc

import CryptoJS from 'crypto-js';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Hàm xử lý đăng nhập
  // const handleLogin = () => {
  
  // if (!email || !password) {
  //   Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ email và mật khẩu');
  //   return;
  // }

  // const encodedEmail = email.replace(/\./g, '_');
  // const userRef = ref(database, 'users/' + encodedEmail);


  // get(userRef)
  //   .then((snapshot) => {
  //     if (snapshot.exists()) {
  //       const userData = snapshot.val();
  //       const hashedPassword = CryptoJS.MD5(password).toString();

  //       if (hashedPassword === userData.password) {
  //         const now = new Date().toISOString();
  //         update(userRef, { lastLogin: now });

  //         // ✅ Kiểm tra loại tài khoản
  //         if (userData.Loai && userData.Loai.toLowerCase() === 'admin') {
  //           Alert.alert('Chào mừng', 'Chào mừng Admin đăng nhập!');
  //           navigation.navigate('AdminScreen', { userEmail: email });
  //         } else {
  //           Alert.alert('Đăng nhập thành công!');
  //           navigation.navigate('HomeScreen', { userEmail: email });
  //         }

  //         setEmail('');
  //         setPassword('');
          
  //       } else {
  //         Alert.alert('Lỗi', 'Email hoặc mật khẩu không đúng');
  //       }
  //     } else {
  //       Alert.alert('Lỗi', 'Email không tồn tại trong hệ thống');
  //     }
  //   })
  //   .catch((error) => {
  //     Alert.alert('Lỗi', 'Đã xảy ra lỗi khi đăng nhập');
  //     console.error(error);
  //   });
  // };
  const handleLogin = () => {
  if (!email || !password) {
    Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ email và mật khẩu');
    return;
  }

  const encodedEmail = email.replace(/\./g, '_');
  const adminRef = ref(database, 'admin/' + encodedEmail);
  const userRef = ref(database, 'users/' + encodedEmail);
  const hashedPassword = CryptoJS.MD5(password).toString();

  // Kiểm tra trong bảng admin trước
  get(adminRef)
    .then((adminSnap) => {
      if (adminSnap.exists()) {
        const adminData = adminSnap.val();

        if (hashedPassword === adminData.password) {
          const now = new Date().toISOString();
          update(adminRef, { lastLogin: now });

          Alert.alert('Chào mừng', 'Đăng nhập Admin thành công!');
          navigation.navigate('AdminScreen', { userEmail: email });

          setEmail('');
          setPassword('');
        } else {
          Alert.alert('Lỗi', 'Email hoặc mật khẩu không đúng (Admin)');
        }

      } else {
        // Không có trong admin → kiểm tra user
        get(userRef)
          .then((userSnap) => {
            if (userSnap.exists()) {
              const userData = userSnap.val();

              if (hashedPassword === userData.password) {
                const now = new Date().toISOString();
                update(userRef, { lastLogin: now });

                Alert.alert('Đăng nhập thành công!');
                navigation.navigate('HomeScreen', { userEmail: email });

                setEmail('');
                setPassword('');
              } else {
                Alert.alert('Lỗi', 'Email hoặc mật khẩu không đúng');
              }
            } else {
              Alert.alert('Lỗi', 'Email không tồn tại');
            }
          })
          .catch((error) => {
            Alert.alert('Lỗi', 'Lỗi khi kiểm tra người dùng');
            console.error(error);
          });
      }
    })
    .catch((error) => {
      Alert.alert('Lỗi', 'Lỗi khi kiểm tra admin');
      console.error(error);
    });
};


  // Ẩn mũi tên quay lại
  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => null,
      title: 'Login',
    });
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Image 
        source={require('../assets/meo.jpg')}
        style={styles.image}
      />

      <Text style={styles.title}>Đăng nhập</Text>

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

      <View style={styles.inputContainer}>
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

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Đăng nhập</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('SignupScreen')}>
        <Text style={styles.loginText}>
          Chưa có tài khoản? <Text style={{ color: '#007BFF' }}>Đăng ký</Text>
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('ForgotPasswordScreen')}>
        <Text style={styles.loginText}>
          <Text style={{ color: '#007BFF' }}>Quên mật khẩu?</Text>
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
