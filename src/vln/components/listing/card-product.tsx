import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import React from 'react'
import { Image } from 'expo-image'
import Lable from '@/components/ui/lable'
import { Clock } from 'lucide-react';

const CardProduct = () => {
    return (
        <TouchableOpacity className='flex-col p-4 border rounded-lg gap-4'
            onPress={() => { console.log("da bam vao toan bo card") }}>
            <View>
                {/* CardProduct */}
                <View className='flex-col items-center gap-2'>
                    {/* hinh anh va tittle */}
                    <View className='flex-row items-center justify-between gap-2'>
                        <Image source={require('@/assets/images/image_logo.png')}
                            style={[styles.image]} />
                        <View className='flex-1 gap-2'>
                            <View className='flex-row justify-start gap-2'>
                                <Lable icon="🔥" title="Hot" backgroundColor="#FFD700" />
                                <Lable icon="⚡" title="Gap" backgroundColor="#FF4500" />
                            </View>
                            <View>
                                <Text>Can tuyen gap nhan vien ban hang</Text>
                            </View>
                        </View>
                    </View>

                    {/* Ten cong ty */}
                    <View className='flex-row gap-1 items-center justify-stretch'>
                        <Text>Doi tac</Text>
                        <Text>Công ty TNHH TM DV VLX Vĩnh Phát</Text>
                    </View>

                    {/* Luong */}
                    <View>
                        <Text>14,5 - 21,5 trieu/thang</Text>
                    </View>

                    {/* Loai cong viec */}
                    <View>
                        <Text>Giup viec tap vu</Text>
                    </View>

                    {/* Dia diem */}
                    <View>
                        <Text>Huyen xuyen moc, Ba Ria - Vung Tau</Text>
                    </View>

                </View>

                {/* button ung tuyen va xem so dien thoai */}
                <View className='flex-row justify-between items-center gap-2'>
                    <TouchableOpacity className="border-1 border-gray-300 bg-gray-100 rounded-full p-3 mr-2"
                        onPress={() => console.log("da bam vao ung tuyen")}>
                        <Text>Ứng tuyển</Text>
                    </TouchableOpacity>
                    <TouchableOpacity className="border-1 border-gray-300 bg-gray-100 rounded-full p-3 mr-2"
                        onPress={() => console.log("da bam vao xem so dien thoai")}>
                        <Text>03309823234</Text>
                    </TouchableOpacity>
                </View>

                {/* Thoi gian dang tuyen */}
                <View>

                    <Text>3 phut truoc</Text>
                </View>
            </View>
        </TouchableOpacity>
    )
}

export default CardProduct

const styles = StyleSheet.create({
    image: {
        width: 80,
        height: 80,
        borderRadius: 4,
        padding: 4,
        borderWidth: 1,
        borderColor: '#E5E7EB'
    }
})