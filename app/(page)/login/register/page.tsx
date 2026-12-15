"use client";

import { RegisterUser, SignUpType } from "@/app/models/types/user";
import { AuthSchema } from "@/app/models/zod/AuthSchema";
import { createClient } from "@/app/lib/supabase/client";
import { RangeThems } from "@/app/themes";
import { useState } from "react";
import { Button, Form, Input, message } from "antd";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";
import z from "zod";
import { useRouter } from "next/navigation";

const Register = () => {
  const [form] = Form.useForm();
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);

  const handleFinish = async (values: SignUpType) => {
    try {
      const parsed = AuthSchema.parse(values);
      setLoading(true);

      const { error } = await supabase.auth.signUp({
        email: parsed.email,
        password: parsed.password,
        options: {
          data: {
            username: parsed.username,
          },
        },
      });

      if (error) {
        if (error.message.includes("already registered")) {
          form.setFields([
            { name: "email", errors: ["Email already registered"] },
          ]);
        } else {
          form.setFields([
            { name: "username", errors: [error.message] },
          ]);
        }
        setLoading(false);
        return;
      }

      message.success("Account created! Please check your email.");
      router.push("/login");
    } catch (error) {
      if (error instanceof z.ZodError) {
        const err = error.issues.map((item) => ({
          name: [item.path[0]],
          errors: [item.message],
        }));
        form.setFields(err);
      }
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-[100vh]  flex justify-center items-center p-6">
      <div className="w-full absolute top-0 flex justify-end items-center p-8 ">
        <RangeThems />
      </div>
      <Form
        form={form}
        size="large"
        layout="vertical"
        className="!flex !flex-col drop-shadow-xs drop-shadow-grey-60 shadow-md shadow-grey-60 !justify-center !items-center !py-6 !px-10 rounded-lg border border-grey-60 "
        onFinish={handleFinish}
      >
        <Form.Item<SignUpType>
          className="!w-full"
          label={<span className="text-black dark:text-white">Email</span>}
          name="email"
          rules={[{ required: true, type: "email", message: "Please input valid email!" }]}
        >
          <Input className="!bg-inherit shadow-xs shadow-grey-60 dark:!text-white !text-black" autoComplete="email" type="email" />
        </Form.Item>

        <Form.Item<SignUpType>
          className="!w-full"
          label={<span className="text-black dark:text-white">Username</span>}
          name="username"
          rules={[{ required: true, message: "Please input your username!" }]}
        >
          <Input className="!bg-inherit shadow-xs shadow-grey-60 dark:!text-white !text-black" autoComplete="username" />
        </Form.Item>

        <Form.Item<SignUpType>
          label={<span className="text-black dark:text-white">Password</span>}
          name="password"
          rules={[{ required: true, min: 8, message: "Password must be at least 8 characters!" }]}
        >
          <Input.Password
            autoComplete="new-password"
            className="!bg-inherit shadow-xs shadow-grey-60 dark:!text-white !text-black"
            iconRender={(visible) => (visible ? <FaRegEye /> : <FaRegEyeSlash />)}
          />
        </Form.Item>

        <Form.Item label={null} className="!w-full">
          <div className="w-full flex flex-col gap-2 ">
            <Button type="primary" htmlType="submit" className="!w-full" loading={loading}>
              Sign Up
            </Button>
            <Button href="/login" type="link" className="!border !w-full !border-blue-700">
              Login
            </Button>
          </div>
        </Form.Item>
      </Form>
    </div>
  );
};

export default Register;